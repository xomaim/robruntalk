using System;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;

static class Program
{
    [STAThread]
    static void Main() { Application.EnableVisualStyles(); Application.Run(new MainForm()); }
}

class MainForm : Form
{
    [DllImport("user32.dll")] static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] static extern void mouse_event(uint f, uint x, uint y, uint d, IntPtr e);
    [DllImport("user32.dll")] static extern short GetAsyncKeyState(int k);
    const uint DOWN = 0x02, UP = 0x04;

    Label posLabel, status;
    NumericUpDown delay;
    CheckBox follow;
    Button btn;
    volatile bool running;
    Point? target;
    int clicks;

    public MainForm()
    {
        Text = "Auto Clicker"; Size = new Size(300, 270); TopMost = true;
        FormBorderStyle = FormBorderStyle.FixedSingle; MaximizeBox = false;
        BackColor = Color.FromArgb(30, 42, 58); ForeColor = Color.White;
        Font = new Font("Segoe UI", 10);

        Controls.Add(new Label { Text = "Auto Clicker", Font = new Font("Segoe UI", 16, FontStyle.Bold),
            ForeColor = Color.FromArgb(77, 163, 255), AutoSize = true, Location = new Point(75, 10) });
        posLabel = new Label { Text = "Click spot: not set (press F6)", AutoSize = true, Location = new Point(40, 55) };
        Controls.Add(posLabel);
        Controls.Add(new Label { Text = "Delay (ms):", AutoSize = true, Location = new Point(60, 88) });
        delay = new NumericUpDown { Minimum = 10, Maximum = 10000, Value = 100, Width = 70, Location = new Point(150, 85) };
        Controls.Add(delay);
        follow = new CheckBox { Text = "Click wherever the mouse is", AutoSize = true, Location = new Point(45, 118) };
        Controls.Add(follow);
        btn = new Button { Text = "Start (F8)", Size = new Size(150, 38), Location = new Point(70, 150),
            BackColor = Color.FromArgb(46, 204, 113), FlatStyle = FlatStyle.Flat, Font = new Font("Segoe UI", 11, FontStyle.Bold) };
        btn.Click += (s, e) => Toggle();
        Controls.Add(btn);
        status = new Label { Text = "Stopped | Clicks: 0", AutoSize = true, Location = new Point(80, 200) };
        Controls.Add(status);

        new Thread(HotkeyLoop) { IsBackground = true }.Start();
    }

    void Toggle()
    {
        if (!running && target == null && !follow.Checked) { status.Text = "Press F6 to set a spot first!"; return; }
        running = !running;
        if (running)
        {
            btn.Text = "Stop (F8)"; btn.BackColor = Color.FromArgb(231, 76, 60);
            new Thread(ClickLoop) { IsBackground = true }.Start();
        }
        else { btn.Text = "Start (F8)"; btn.BackColor = Color.FromArgb(46, 204, 113); status.Text = "Stopped | Clicks: " + clicks; }
    }

    void ClickLoop()
    {
        while (running)
        {
            int ms = 100; bool f = false;
            Invoke(new Action(() => { ms = (int)delay.Value; f = follow.Checked; }));
            if (!f && target.HasValue) SetCursorPos(target.Value.X, target.Value.Y);
            mouse_event(DOWN, 0, 0, 0, IntPtr.Zero); Thread.Sleep(20); mouse_event(UP, 0, 0, 0, IntPtr.Zero);
            clicks++;
            BeginInvoke(new Action(() => { if (running) status.Text = "Running | Clicks: " + clicks; }));
            Thread.Sleep(ms);
        }
    }

    void HotkeyLoop()
    {
        bool p6 = false, p8 = false;
        while (true)
        {
            bool n6 = (GetAsyncKeyState(0x75) & 0x8000) != 0, n8 = (GetAsyncKeyState(0x77) & 0x8000) != 0;
            if (n6 && !p6) BeginInvoke(new Action(() => { target = Cursor.Position; posLabel.Text = "Click spot: " + target.Value.X + ", " + target.Value.Y; }));
            if (n8 && !p8) BeginInvoke(new Action(Toggle));
            p6 = n6; p8 = n8; Thread.Sleep(30);
        }
    }
}
