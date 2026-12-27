param([Parameter(Mandatory=$true)][int]$ProcessId, [Parameter(Mandatory=$true)][string]$Out, [double]$Seconds = 10, [int]$W = 0, [int]$H = 0, [int]$Fps = 60, [switch]$Cursor)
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
  public static string Shape(IntPtr h) { RECT r; GetWindowRect(h, out r); return (r.R - r.L) + "x" + (r.B - r.T); }
  public static void Redraw(IntPtr h, System.Diagnostics.Process p) { while (!p.HasExited) { RedrawWindow(h, IntPtr.Zero, IntPtr.Zero, 1); System.Threading.Thread.Sleep(7); } }
}
"@
[Rec]::SetProcessDPIAware() | Out-Null
$window = [Rec]::Find([uint32]$ProcessId)
if ($window -eq [IntPtr]::Zero) { "No visible window for process $ProcessId"; exit 1 }
if ($W -and $H) { [Rec]::Size($window, $W, $H); Start-Sleep -Milliseconds 400 }
$draw = if ($Cursor) { 1 } else { 0 }
$graph = "gfxcapture=hwnd=$($window.ToInt64()):max_framerate=${Fps}:capture_cursor=${draw}:width=-2:height=-2,hwdownload,format=bgra,format=yuv444p"
$log = [System.IO.Path]::ChangeExtension($Out, "log")
$ffmpeg = Start-Process ffmpeg -NoNewWindow -PassThru -RedirectStandardError $log -ArgumentList "-y -hide_banner -filter_complex `"$graph`" -t $Seconds -fps_mode passthrough -c:v libx264 -preset ultrafast -crf 6 `"$Out`""
$null = $ffmpeg.Handle
[Rec]::Redraw($window, $ffmpeg)
if ($ffmpeg.ExitCode -ne 0) { "Recording failed, see $log"; exit 1 }
$unique = (ffmpeg -hide_banner -i $Out -vf mpdecimate -f null NUL 2>&1 | Out-String) -split "frame=" | Select-Object -Last 1
"$Out $([Rec]::Shape($window)), {0} different frames in $Seconds s" -f ($unique.Trim() -split '\s+')[0]
