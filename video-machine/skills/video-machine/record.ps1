param([Parameter(Mandatory=$true)][int]$ProcessId, [Parameter(Mandatory=$true)][string]$Out, [double]$Seconds = 10, [int]$W = 0, [int]$H = 0, [int]$Fps = 60, [switch]$Cursor, [switch]$Hide)
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class Rec {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern bool RedrawWindow(IntPtr h, IntPtr r, IntPtr g, uint f);
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  public static IntPtr Find(uint target) { IntPtr best = IntPtr.Zero; long area = 0;
    EnumWindows((h, l) => { uint pid; GetWindowThreadProcessId(h, out pid); RECT r;
      if (pid == target && IsWindowVisible(h) && GetWindowRect(h, out r)) { long a = (long)(r.R - r.L) * (r.B - r.T); if (a > area) { area = a; best = h; } } return true; }, IntPtr.Zero);
    return best; }
  public static void Size(IntPtr h, int w, int t) { SetWindowPos(h, IntPtr.Zero, 0, 0, w, t, 0x0016); }
  public static void Move(IntPtr h, int x, int y) { SetWindowPos(h, IntPtr.Zero, x, y, 0, 0, 0x0015); }
  public static int[] Box(IntPtr h) { RECT r; GetWindowRect(h, out r); return new[] { r.R - r.L, r.B - r.T }; }
  public static bool Redraw(IntPtr h, System.Diagnostics.Process p, double limit) { var t = System.Diagnostics.Stopwatch.StartNew(); while (!p.HasExited) { if (t.Elapsed.TotalSeconds > limit) { p.Kill(); p.WaitForExit(); return false; } RedrawWindow(h, IntPtr.Zero, IntPtr.Zero, 1); System.Threading.Thread.Sleep(7); } return true; }
}
"@
[Rec]::SetProcessDPIAware() | Out-Null
$window = [Rec]::Find([uint32]$ProcessId)
if ($window -eq [IntPtr]::Zero) { "No visible window for process $ProcessId"; exit 1 }
$box = [Rec]::Box($window)
if (-not ($W -and $H)) { $W, $H = $box }
if ($Hide) { [Rec]::Move($window, -$W - 40, 0) }
[Rec]::Size($window, $W, $H - 40); Start-Sleep -Milliseconds 250
[Rec]::Size($window, $W, $H); Start-Sleep -Milliseconds 400
$draw = if ($Cursor) { 1 } else { 0 }
$graph = "gfxcapture=hwnd=$($window.ToInt64()):max_framerate=${Fps}:capture_cursor=${draw}:width=-2:height=-2,hwdownload,format=bgra,format=yuv444p"
$log = [System.IO.Path]::ChangeExtension($Out, "log")
$ffmpeg = Start-Process ffmpeg -NoNewWindow -PassThru -RedirectStandardError $log -ArgumentList "-y -hide_banner -filter_complex `"$graph`" -t $Seconds -fps_mode passthrough -c:v libx264 -preset ultrafast -crf 6 `"$Out`""
$null = $ffmpeg.Handle
if (-not [Rec]::Redraw($window, $ffmpeg, $Seconds * 2 + 15)) { "The window sent no pictures, so the recording was stopped. Is it open and not minimized?"; exit 1 }
if ($ffmpeg.ExitCode -ne 0) { "Recording failed, see $log"; exit 1 }
$unique = ffmpeg -v error -i $Out -vf mpdecimate -f null -progress - NUL | Select-String '^frame=(\d+)' | Select-Object -Last 1
"$Out $([Rec]::Box($window) -join 'x'), $($unique.Matches[0].Groups[1].Value) different frames in $Seconds s"
