param(
  [Parameter(Mandatory = $true)][string]$App,
  [Parameter(Mandatory = $true)][string]$Out,
  [string]$Arguments = "",
  [string]$Shots = "8000:window",
  [string]$Record = "",
  [int]$Fps = 20,
  [int]$W = 3840,
  [int]$H = 2400,
  [string]$Data = ""
)
$ErrorActionPreference = "Stop"
Add-Type -ReferencedAssemblies System.Drawing @"
using System; using System.Diagnostics; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class Cam {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h, IntPtr dc, uint flags);
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int a, out RECT r, int size);
  public static IntPtr Find(uint target) {
    IntPtr best = IntPtr.Zero; long area = 0;
    EnumWindows((h, l) => { uint pid; GetWindowThreadProcessId(h, out pid); RECT r;
      if (pid == target && IsWindowVisible(h) && GetWindowRect(h, out r)) { long a = (long)(r.R - r.L) * (r.B - r.T); if (a > area) { area = a; best = h; } }
      return true; }, IntPtr.Zero);
    return best;
  }
  public static void Size(IntPtr h, int w, int t) { SetWindowPos(h, IntPtr.Zero, -w - 40, 0, w, t, 0x14); }
  public static Bitmap Grab(IntPtr h) {
    RECT r, v; if (!GetWindowRect(h, out r) || r.R <= r.L || r.B <= r.T) throw new Exception("The window is gone");
    if (DwmGetWindowAttribute(h, 9, out v, 16) != 0 || v.R <= v.L || v.L < r.L || v.T < r.T || v.R > r.R || v.B > r.B) v = r;
    using (var full = new Bitmap(r.R - r.L, r.B - r.T, PixelFormat.Format32bppRgb)) {
      using (var g = Graphics.FromImage(full)) { IntPtr dc = g.GetHdc(); PrintWindow(h, dc, 2); g.ReleaseHdc(dc); }
      return full.Clone(new Rectangle(v.L - r.L, v.T - r.T, (v.R - v.L) / 2 * 2, (v.B - v.T) / 2 * 2), PixelFormat.Format32bppRgb);
    }
  }
  public static string Capture(IntPtr h, string path) { using (var b = Grab(h)) { b.Save(path, ImageFormat.Png); return b.Width + "x" + b.Height; } }
  public static string Film(IntPtr h, string path, int fps, int ms) {
    int w, t; using (var b = Grab(h)) { w = b.Width; t = b.Height; }
    try { Console.InputEncoding = new System.Text.UTF8Encoding(false); } catch (System.IO.IOException) {}
    var p = Process.Start(new ProcessStartInfo("ffmpeg", "-y -loglevel error -f rawvideo -pix_fmt bgr0 -s " + w + "x" + t + " -r " + fps + " -i - -c:v libx264 -preset ultrafast -crf 4 -pix_fmt yuv444p \"" + path + "\"") { UseShellExecute = false, RedirectStandardInput = true });
    var o = p.StandardInput.BaseStream; var buf = new byte[w * t * 4]; int real = 0; long n = 0, total = (long)ms * fps / 1000; var clock = Stopwatch.StartNew();
    try {
      while (n < total) {
        using (var b = Grab(h)) {
          if (b.Width != w || b.Height != t) throw new Exception("The window changed its size while recording");
          var d = b.LockBits(new Rectangle(0, 0, w, t), ImageLockMode.ReadOnly, PixelFormat.Format32bppRgb); Marshal.Copy(d.Scan0, buf, 0, buf.Length); b.UnlockBits(d);
        }
        real++; long due = Math.Max(clock.ElapsedMilliseconds * fps / 1000 + 1, n + 1);
        while (n < due && n < total) { o.Write(buf, 0, buf.Length); n++; }
        long wait = n * 1000 / fps - clock.ElapsedMilliseconds; if (wait > 0) System.Threading.Thread.Sleep((int)wait);
      }
    } finally { o.Close(); p.WaitForExit(); }
    return w + "x" + t + ", " + (real * 1000.0 / ms).ToString("0.0") + " real frames a second";
  }
}
"@
[Cam]::SetProcessDPIAware() | Out-Null
$App = (Resolve-Path -LiteralPath $App).Path
$name = [IO.Path]::GetFileNameWithoutExtension($App)
if (Get-Process -Name $name -ErrorAction SilentlyContinue) { "$name is already running and may be the user's own window. Nothing captured."; exit 1 }
New-Item -ItemType Directory -Force $Out | Out-Null
$Out = (Resolve-Path -LiteralPath $Out).Path
$start = New-Object Diagnostics.ProcessStartInfo $App, $Arguments
$start.UseShellExecute = $false
$start.WorkingDirectory = $Out
$start.EnvironmentVariables["__COMPAT_LAYER"] = "HighDpiAware"
if ($Data) {
  $folders = @{ USERPROFILE = "home"; APPDATA = "home\AppData\Roaming"; LOCALAPPDATA = "home\AppData\Local" }
  foreach ($key in $folders.Keys) { $start.EnvironmentVariables[$key] = (New-Item -ItemType Directory -Force (Join-Path $Data $folders[$key])).FullName }
}
$p = [Diagnostics.Process]::Start($start)
try {
  $clock = [Diagnostics.Stopwatch]::StartNew()
  $window = [IntPtr]::Zero
  while ($window -eq [IntPtr]::Zero -and $clock.ElapsedMilliseconds -lt 40000 -and -not $p.HasExited) { Start-Sleep -Milliseconds 100; $window = [Cam]::Find([uint32]$p.Id) }
  if ($window -eq [IntPtr]::Zero) { "$name opened no window of its own. Nothing captured."; exit 1 }
  $jobs = @($Shots -split ',' | Where-Object { $_ } | ForEach-Object { $at, $label = $_ -split ':'; [pscustomobject]@{ At = [int]$at; Name = $label; Length = 0 } })
  if ($Record) { $at, $length = $Record -split ':'; $jobs += [pscustomobject]@{ At = [int]$at; Name = "recording"; Length = [int]$length } }
  foreach ($job in ($jobs | Sort-Object At)) {
    $sizeAt = $job.At - 2000 - $clock.ElapsedMilliseconds
    if ($sizeAt -gt 0) { Start-Sleep -Milliseconds $sizeAt }
    $window = [Cam]::Find([uint32]$p.Id)
    [Cam]::Size($window, $W, $H)
    $left = $job.At - $clock.ElapsedMilliseconds
    if ($left -gt 0) { Start-Sleep -Milliseconds $left }
    if ($job.Length) { "recording.mkv " + [Cam]::Film($window, (Join-Path $Out "recording.mkv"), $Fps, $job.Length) }
    else { "$($job.Name).png " + [Cam]::Capture($window, (Join-Path $Out "$($job.Name).png")) }
  }
} finally {
  if (-not $p.HasExited) { taskkill /T /F /PID $p.Id 2>$null | Out-Null }
}
