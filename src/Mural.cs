// Mural: janela sem borda que mora atrás de todas as outras, no segundo monitor.
// Compila com o csc que já vem no Windows (C# 5), sem instalar nada. Ver compilar.cmd.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Win32;

[assembly: System.Reflection.AssemblyTitle("Mural")]
[assembly: System.Reflection.AssemblyVersion("1.4.0.0")]

static class Win {
    [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
    [StructLayout(LayoutKind.Sequential)] public struct WINDOWPOS { public IntPtr hwnd, depois; public int x, y, cx, cy; public uint flags; }
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr depois, int x, int y, int cx, int cy, uint f);
    [DllImport("user32.dll", EntryPoint = "SetWindowLongPtrW")] public static extern IntPtr SetWindowLongPtr(IntPtr h, int i, IntPtr v);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr FindWindow(string c, string t);
    [DllImport("user32.dll")] public static extern bool RegisterHotKey(IntPtr h, int id, uint mod, uint tecla);
    [DllImport("user32.dll")] public static extern bool UnregisterHotKey(IntPtr h, int id);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern uint RegisterWindowMessage(string s);
    [DllImport("user32.dll")] public static extern bool AllowSetForegroundWindow(int pid);
    [DllImport("user32.dll")] public static extern IntPtr GetTopWindow(IntPtr h);
    [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr h, uint c);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll", EntryPoint = "GetWindowLongPtrW")] public static extern IntPtr GetWindowLongPtr(IntPtr h, int i);
    [DllImport("user32.dll")] public static extern bool GetLayeredWindowAttributes(IntPtr h, out uint cor, out byte alfa, out uint f);
    [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out int v, int n);
    public delegate void Aviso(IntPtr g, uint ev, IntPtr h, int o, int f, uint t, uint ms);
    [DllImport("user32.dll")] public static extern IntPtr SetWinEventHook(uint de, uint ate, IntPtr m, Aviso a, uint p, uint t, uint f);
    [DllImport("user32.dll")] public static extern IntPtr RegisterPowerSettingNotification(IntPtr h, ref Guid g, uint f);
    public static Guid TELA = new Guid("6fe69556-704a-47a0-8f24-c28d936fda47");   // GUID_CONSOLE_DISPLAY_STATE
    public static readonly IntPtr FUNDO = new IntPtr(1), TOPO = new IntPtr(-1), NAO_TOPO = new IntPtr(-2);
}

static class Pastas {
    // A variável MURAL_DADOS serve para testar sem encostar nos dados de verdade.
    static readonly string teste = Environment.GetEnvironmentVariable("MURAL_DADOS");
    public static readonly bool Teste = !string.IsNullOrEmpty(teste);
    public static readonly string App = AppDomain.CurrentDomain.BaseDirectory;
    public static readonly string Dados = Teste ? teste : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Mural");
    public static readonly string Fotos = Path.Combine(Dados, "fotos");
    public static readonly string Backup = Teste ? Path.Combine(teste, "backup") : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "Backup do Mural");
    public static readonly string Estado = Path.Combine(Dados, "mural.json");
    public static readonly string Config = Path.Combine(Dados, "config.json");
    public static readonly string Agendas = Path.Combine(Dados, "agendas.dat");

    public static void Criar() { Directory.CreateDirectory(Dados); Directory.CreateDirectory(Fotos); Directory.CreateDirectory(Backup); }
    // Grava em arquivo temporário e troca: uma queda de luz não deixa o arquivo pela metade.
    public static void Gravar(string arq, byte[] b) {
        string tmp = arq + ".tmp";
        using (var f = new FileStream(tmp, FileMode.Create, FileAccess.Write)) { f.Write(b, 0, b.Length); f.Flush(true); }
        if (File.Exists(arq)) File.Replace(tmp, arq, null); else File.Move(tmp, arq);
    }
    public static void Erro(string onde, Exception e) {
        try {
            string arq = Path.Combine(Dados, "erros.txt");
            if (File.Exists(arq) && new FileInfo(arq).Length > 200000) File.Delete(arq);
            File.AppendAllText(arq, DateTime.Now.ToString("s") + " " + onde + ": " + e.GetType().Name + " " + Agenda.SemSegredo(e.Message) + "\r\n");
        } catch { }
    }
}

class Agenda {
    public string id { get; set; }
    public string url { get; set; }
    public string nome { get; set; }
    static readonly byte[] sal = Encoding.UTF8.GetBytes("Mural.agendas.v1");

    public static string SemSegredo(string s) { return Regex.Replace(s ?? "", @"https?://\S+", "[endereço]"); }
    public static List<Agenda> Ler() {
        try {
            if (!File.Exists(Pastas.Agendas)) return new List<Agenda>();
            var b = ProtectedData.Unprotect(File.ReadAllBytes(Pastas.Agendas), sal, DataProtectionScope.CurrentUser);
            return new JavaScriptSerializer().Deserialize<List<Agenda>>(Encoding.UTF8.GetString(b)) ?? new List<Agenda>();
        } catch (Exception e) { Pastas.Erro("ler agendas", e); return new List<Agenda>(); }
    }
    public static void Salvar(List<Agenda> l) {
        Pastas.Gravar(Pastas.Agendas, ProtectedData.Protect(Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(l)), sal, DataProtectionScope.CurrentUser));
    }
    public string Cache { get { return Path.Combine(Pastas.Dados, "agenda-" + id + ".ics"); } }

    public static bool Valida(string s, out Uri u) {
        return Uri.TryCreate(s, UriKind.Absolute, out u) && u.Scheme == "https" && u.Host == "calendar.google.com"
            && u.AbsolutePath.StartsWith("/calendar/ical/") && u.AbsolutePath.EndsWith(".ics");
    }
    public static string Baixar(string url) {
        var r = (HttpWebRequest)WebRequest.Create(url);
        r.Timeout = 20000; r.ReadWriteTimeout = 20000; r.UserAgent = "Mural/1.0"; r.AllowAutoRedirect = false;
        r.AutomaticDecompression = DecompressionMethods.GZip | DecompressionMethods.Deflate;
        r.CachePolicy = new System.Net.Cache.HttpRequestCachePolicy(System.Net.Cache.HttpRequestCacheLevel.NoCacheNoStore);
        using (var p = (HttpWebResponse)r.GetResponse())
        using (var s = p.GetResponseStream())
        using (var m = new MemoryStream()) {
            var b = new byte[65536]; int n;
            while ((n = s.Read(b, 0, b.Length)) > 0) { m.Write(b, 0, n); if (m.Length > 30000000) throw new InvalidDataException("agenda grande demais"); }
            string t = Encoding.UTF8.GetString(m.ToArray());
            if (!t.TrimStart('\uFEFF').StartsWith("BEGIN:VCALENDAR")) throw new InvalidDataException("resposta não é uma agenda");
            // O Google muda o DTSTAMP a cada pedido; sem ele dá para saber se algo mudou de verdade.
            return Regex.Replace(t, @"^DTSTAMP[^\n]*\n", "", RegexOptions.Multiline);
        }
    }
}

class Preferencias {
    public string monitor { get; set; }
    public string ultimoBackup { get; set; }
    public bool jaAbriu { get; set; }
    public bool desligado { get; set; }
    public static Preferencias Ler() { try { return new JavaScriptSerializer().Deserialize<Preferencias>(File.ReadAllText(Pastas.Config)) ?? new Preferencias(); } catch { return new Preferencias(); } }
    public void Salvar() { try { Pastas.Gravar(Pastas.Config, Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(this))); } catch (Exception e) { Pastas.Erro("config", e); } }
}

// O post-it que abre por cima de tudo com Ctrl+Alt+N.
class Captura : Form {
    readonly TextBox caixa = new TextBox();
    public event Action<string> Pronto;
    public Captura() {
        FormBorderStyle = FormBorderStyle.None; ShowInTaskbar = false; TopMost = true; StartPosition = FormStartPosition.Manual;
        AutoScaleMode = AutoScaleMode.None; BackColor = Color.FromArgb(255, 213, 61); Text = "Novo recado";
        caixa.Multiline = true; caixa.BorderStyle = BorderStyle.None; caixa.BackColor = BackColor; caixa.ForeColor = Color.FromArgb(38, 49, 60); caixa.MaxLength = 600; caixa.AccessibleName = "Texto do recado";
        var dica = new Label { Text = "Enter cola na parede    Shift+Enter pula linha    Esc cancela", Dock = DockStyle.Bottom, ForeColor = Color.FromArgb(92, 74, 10), TextAlign = ContentAlignment.MiddleCenter };
        caixa.Dock = DockStyle.Fill; Controls.Add(caixa); Controls.Add(dica);
        float z; using (var g = CreateGraphics()) z = g.DpiX / 96f;
        Size = new Size((int)(400 * z), (int)(236 * z)); Padding = new Padding((int)(24 * z), (int)(24 * z), (int)(24 * z), (int)(8 * z)); dica.Height = (int)(34 * z);
        caixa.Font = new Font("Segoe Print", 17 * z, GraphicsUnit.Pixel); dica.Font = new Font("Segoe UI", 12 * z, GraphicsUnit.Pixel);
        caixa.KeyDown += (s, e) => {
            if (e.KeyCode == Keys.Escape) { e.SuppressKeyPress = true; Hide(); }
            else if (e.KeyCode == Keys.Enter && !e.Shift) { e.SuppressKeyPress = true; string t = caixa.Text.Trim(); Hide(); if (t.Length > 0 && Pronto != null) Pronto(t); }
        };
        Deactivate += (s, e) => { if (caixa.Text.Trim().Length == 0) Hide(); };
    }
    protected override CreateParams CreateParams { get { var c = base.CreateParams; c.ExStyle |= 0x80; c.ClassStyle |= 0x20000; return c; } }
    public void Abrir() {
        if (!Visible) caixa.Clear();
        var a = Screen.FromPoint(Cursor.Position).WorkingArea;
        Location = new Point(a.X + (a.Width - Width) / 2, a.Y + (a.Height - Height) / 3);
        Show(); Win.SetForegroundWindow(Handle); Activate(); caixa.Focus();
    }
}

// A janela do aplicativo: abre pelo menu Iniciar ou pelo ícone, e some da memória quando é fechada. O mural continua.
class Painel : Form {
    readonly WebView2 web = new WebView2();
    readonly System.Windows.Forms.Timer t = new System.Windows.Forms.Timer { Interval = 700 };
    readonly Func<Dictionary<string, object>> estado; readonly Func<Task<string>> foto; readonly Action<string, string> fazer;
    string ultimo; bool pronto, tirando;
    public Painel(Func<Dictionary<string, object>> estado, Func<Task<string>> foto, Action<string, string> fazer, Icon icone) {
        this.estado = estado; this.foto = foto; this.fazer = fazer;
        Text = "Painel do Mural"; if (icone != null) Icon = icone; AutoScaleMode = AutoScaleMode.None; BackColor = web.DefaultBackgroundColor = Color.FromArgb(142, 170, 181);
        float z; using (var g = CreateGraphics()) z = g.DpiX / 96f;
        ClientSize = new Size((int)(980 * z), (int)(620 * z)); FormBorderStyle = FormBorderStyle.FixedSingle; MaximizeBox = false; StartPosition = FormStartPosition.Manual;
        var a = Screen.PrimaryScreen.WorkingArea; Location = new Point(a.X + (a.Width - Width) / 2, a.Y + (a.Height - Height) / 2);
        web.Dock = DockStyle.Fill; Controls.Add(web);
        t.Tick += (s, e) => Contar(); Activated += (s, e) => Fotografar();
        FormClosed += (s, e) => { t.Dispose(); web.Dispose(); };
    }
    public async void Carregar(CoreWebView2Environment amb) {
        try {
            await web.EnsureCoreWebView2Async(amb); if (IsDisposed) return;
            var c = web.CoreWebView2; var s = c.Settings;
            s.AreDevToolsEnabled = false; s.AreDefaultContextMenusEnabled = false; s.IsStatusBarEnabled = false; s.IsZoomControlEnabled = false; s.AreBrowserAcceleratorKeysEnabled = false; s.AreHostObjectsAllowed = false;
            c.SetVirtualHostNameToFolderMapping("mural.example", Path.Combine(Pastas.App, "web"), CoreWebView2HostResourceAccessKind.DenyCors);
            c.NavigationStarting += (o, e) => { if (!e.Uri.StartsWith("https://mural.example/")) e.Cancel = true; };
            c.NewWindowRequested += (o, e) => { e.Handled = true; };
            c.WebMessageReceived += (o, e) => {
                if (!e.Source.StartsWith("https://mural.example/")) return;
                var m = e.TryGetWebMessageAsString().Split(new[] { '|' }, 2);
                if (m[0] == "pronto") { pronto = true; ultimo = null; Contar(); Fotografar(); t.Start(); }
                else { fazer(m[0], m.Length > 1 ? m[1] : ""); if (!IsDisposed) { Contar(); Depois(m[0] == "ligar" || m[0] == "monitor" ? 900 : 300); } }
            };
            c.Navigate("https://mural.example/painel.html");
        } catch (Exception e) { Pastas.Erro("painel", e); }
    }
    async void Depois(int ms) { await Task.Delay(ms); Fotografar(); }
    void Contar() {
        if (!pronto || IsDisposed) return;
        string j = new JavaScriptSerializer().Serialize(estado()); if (j == ultimo) return;
        ultimo = j; web.CoreWebView2.PostWebMessageAsJson(j);
    }
    async void Fotografar() {
        if (!pronto || tirando || IsDisposed) return;
        tirando = true; string f = null; try { f = await foto(); } catch (Exception e) { Pastas.Erro("foto do painel", e); }
        tirando = false; if (f != null && !IsDisposed) web.CoreWebView2.PostWebMessageAsJson("{\"foto\":\"" + f + "\"}");
    }
}

class Parede : Form {
    const string ORIGEM = "https://mural.example/";
    readonly WebView2 web = new WebView2();
    readonly NotifyIcon icone = new NotifyIcon();
    readonly Captura captura = new Captura();
    readonly System.Windows.Forms.Timer tAgenda = new System.Windows.Forms.Timer { Interval = 5 * 60000 }, tVigia = new System.Windows.Forms.Timer { Interval = 1000 }, tTela = new System.Windows.Forms.Timer { Interval = 1200 };
    readonly Preferencias pref = Preferencias.Ler();
    readonly uint avisoBarra = Win.RegisterWindowMessage("TaskbarCreated");
    readonly Dictionary<string, string> textos = new Dictionary<string, string>();
    readonly List<string> semAtalho = new List<string>();
    CoreWebView2Environment ambiente; Painel painel; bool querPainel;
    List<Agenda> agendas = Agenda.Ler();
    bool frente, saindo, paginaPronta, dormindo, buscando, falhou, estadoBloqueado;
    DateTime ultima = DateTime.MinValue, cobertoDesde = DateTime.MaxValue;
    bool bloqueado, apagada;
    readonly List<string> pendentes = new List<string>();   // o que a página precisa saber quando acordar
    Win.Aviso ouvinte;                       // guardado aqui para o coletor de lixo não levar embora
    static readonly int ESPERA = Pastas.Teste ? 3 : 20;   // segundos coberto antes de dormir

    public Parede(bool comPainel) {
        querPainel = comPainel;
        Text = "Mural"; FormBorderStyle = FormBorderStyle.None; ShowInTaskbar = false; StartPosition = FormStartPosition.Manual;
        AutoScaleMode = AutoScaleMode.None; BackColor = Color.FromArgb(142, 170, 181);
        try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
        web.Dock = DockStyle.Fill; web.DefaultBackgroundColor = BackColor; Controls.Add(web);
        MontarIcone();
        captura.Pronto += t => { Acordar(); Falar(new { t = "recado", texto = t }); };
        tAgenda.Tick += (s, e) => { Buscar(); FazerBackup(); };
        tVigia.Tick += (s, e) => { Receber(); Vigiar(); };
        tTela.Tick += (s, e) => { tTela.Stop(); Posicionar(); };
        SystemEvents.DisplaySettingsChanged += TelaMudou;
        SystemEvents.PowerModeChanged += Energia;
        SystemEvents.SessionSwitch += Sessao;
        Shown += (s, e) => Iniciar();
    }

    protected override CreateParams CreateParams { get { var c = base.CreateParams; c.ExStyle |= 0x80; return c; } }   // fora do Alt+Tab
    protected override bool ShowWithoutActivation { get { return true; } }

    protected override void OnHandleCreated(EventArgs e) {
        base.OnHandleCreated(e);
        Win.RegisterPowerSettingNotification(Handle, ref Win.TELA, 0);
        semAtalho.Clear();
        if (!Win.RegisterHotKey(Handle, 1, 0x4003, (uint)Keys.M)) semAtalho.Add("Ctrl+Alt+M");
        if (!Win.RegisterHotKey(Handle, 2, 0x4003, (uint)Keys.N)) semAtalho.Add("Ctrl+Alt+N");
    }

    protected override void WndProc(ref Message m) {
        if (m.Msg == 0x46 && !frente && IsHandleCreated) {                 // WM_WINDOWPOSCHANGING: mantém no fundo
            var p = (Win.WINDOWPOS)Marshal.PtrToStructure(m.LParam, typeof(Win.WINDOWPOS));
            p.depois = Win.FUNDO; p.flags &= ~4u; Marshal.StructureToPtr(p, m.LParam, false);
        } else if (m.Msg == 0x312) {                                         // atalhos
            if ((int)m.WParam == 1) Alternar(); else captura.Abrir();
        } else if (m.Msg == avisoBarra) { tTela.Stop(); tTela.Start(); }
        else if (m.Msg == 0x218 && (int)m.WParam == 0x8013 && (Guid)Marshal.PtrToStructure(m.LParam, typeof(Guid)) == Win.TELA) {   // tela apagou (0) ou acendeu
            apagada = Marshal.ReadInt32(m.LParam, 20) == 0; Vigiar();
        } else if (m.Msg == 0x11 || m.Msg == 0x16) saindo = true;             // o Windows está desligando
        base.WndProc(ref m);
    }
    protected override void OnFormClosing(FormClosingEventArgs e) {
        if (e.CloseReason == CloseReason.UserClosing && !saindo) { e.Cancel = true; if (frente) Alternar(); }   // Alt+F4 só recolhe
        base.OnFormClosing(e);
    }
    protected override void OnHandleDestroyed(EventArgs e) {
        base.OnHandleDestroyed(e);
        if (saindo || RecreatingHandle) return;
        // O Explorer reiniciou e levou a janela junto: abre de novo.
        saindo = true; icone.Visible = false;
        try { Process.Start(new ProcessStartInfo(Application.ExecutablePath, "--espera") { UseShellExecute = false }); } catch (Exception x) { Pastas.Erro("reabrir", x); }
        Environment.Exit(0);
    }

    /* ---- monitor ---- */
    Screen Escolhida() {
        var t = Screen.AllScreens;
        return t.FirstOrDefault(s => s.DeviceName == pref.monitor) ?? t.FirstOrDefault(s => !s.Primary);
    }
    void Posicionar() {
        var s = Escolhida();
        if (s == null || pref.desligado) { if (!frente || pref.desligado) { web.Visible = false; Hide(); return; } s = Screen.PrimaryScreen; }   // desligado no painel, ou sem o segundo monitor: espera
        if (!Visible) { Show(); if (!dormindo) web.Visible = true; }   // escondida antes do Hide: só assim o WebView aceita dormir
        // Presa à área de trabalho: "mostrar área de trabalho" (Win+D) não esconde o mural.
        // Precisa vir depois do Show, porque o WinForms troca a dona da janela ao exibir.
        IntPtr mesa = Win.FindWindow("Progman", null);
        if (mesa != IntPtr.Zero) Win.SetWindowLongPtr(Handle, -8, mesa);
        var r = frente ? s.WorkingArea : s.Bounds;   // na frente, deixa a barra de tarefas à vista
        Win.SetWindowPos(Handle, frente ? Win.TOPO : Win.FUNDO, r.X, r.Y, r.Width, r.Height, 0x10);
        Falar(new { t = "tela", baixo = frente ? 0 : Barra(s) });
    }
    static int Barra(Screen s) { return Math.Max(0, s.Bounds.Bottom - s.WorkingArea.Bottom); }
    void TelaMudou(object o, EventArgs e) { if (IsHandleCreated) BeginInvoke((Action)(() => { tTela.Stop(); tTela.Start(); })); }
    void Energia(object o, PowerModeChangedEventArgs e) { if (e.Mode == PowerModes.Resume && IsHandleCreated) BeginInvoke((Action)(() => { tTela.Stop(); tTela.Start(); Buscar(); })); }

    /* ---- painel ---- */
    public void AbrirPainel() {
        if (ambiente == null) { querPainel = true; return; }
        if (painel == null || painel.IsDisposed) { painel = new Painel(Resumo, Foto, Pedido, Icon); painel.Show(); painel.Carregar(ambiente); }
        if (painel.WindowState == FormWindowState.Minimized) painel.WindowState = FormWindowState.Normal;
        Win.SetForegroundWindow(painel.Handle); painel.Activate();
    }
    Dictionary<string, object> Resumo() {
        var atual = Escolhida(); int i = 0; var d = new Dictionary<string, object>();
        d["ligado"] = !pref.desligado; d["frente"] = frente;
        d["situacao"] = pref.desligado ? "desligado" : atual == null ? "semMonitor" : dormindo ? "dormindo" : frente ? "frente" : "noAr";
        d["monitores"] = Screen.AllScreens.Select(t => new { id = t.DeviceName, n = ++i, x = t.Bounds.X, y = t.Bounds.Y, l = t.Bounds.Width, a = t.Bounds.Height, principal = t.Primary, atual = atual != null && t.DeviceName == atual.DeviceName }).ToArray();
        d["agendas"] = agendas.Select(a => a.nome).ToArray(); d["falha"] = falhou; d["buscando"] = buscando; d["atualizada"] = ultima == DateTime.MinValue ? "" : ultima.Date == DateTime.Today ? ultima.ToString("HH:mm") : ultima.ToString("dd/MM HH:mm");
        d["inicio"] = AbreSozinho(); d["semAtalho"] = semAtalho.ToArray();
        return d;
    }
    async Task<string> Foto() {
        if (!paginaPronta || !Visible) return null;
        if (dormindo) { Acordar(); await Task.Delay(400); }
        using (var m = new MemoryStream()) {
            var tira = web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Jpeg, m);
            if (await Task.WhenAny(tira, Task.Delay(3000)) != tira) return null;
            await tira; return Convert.ToBase64String(m.ToArray());
        }
    }
    void Pedido(string t, string v) {
        switch (t) {
            case "ligar": Ligar(v == "1"); break;
            case "frente": Alternar(); break;
            case "recado": captura.Abrir(); break;
            case "monitor": if (Screen.AllScreens.Any(s => s.DeviceName == v)) { pref.monitor = v; pref.Salvar(); Posicionar(); } break;
            case "atualizar": Acordar(); Buscar(); break;
            case "agenda": if (!frente) Alternar(); Falar(new { t = "abrirAgenda" }); break;
            case "inicio": AbrirSozinho(v == "1"); break;
            case "backup": AbrirBackup(); break;
            case "fechar": Sair(); break;
        }
    }
    void Ligar(bool sim) {
        pref.desligado = !sim; pref.Salvar();
        if (!sim && frente) { frente = false; Win.SetWindowPos(Handle, Win.NAO_TOPO, 0, 0, 0, 0, 0x13); }
        Posicionar();
    }

    void Alternar() {
        if (pref.desligado) { pref.desligado = false; pref.Salvar(); }
        frente = !frente;
        if (frente) { Acordar(); Posicionar(); Win.SetForegroundWindow(Handle); Activate(); web.Focus(); }
        else { Win.SetWindowPos(Handle, Win.NAO_TOPO, 0, 0, 0, 0, 0x13); Posicionar(); }
    }

    /* ---- sono: algo tampa o mural inteiro, ou não há tela para ver (bloqueada, apagada, monitor ausente). Tela cheia em outro monitor não conta ---- */
    void Sessao(object o, SessionSwitchEventArgs e) {
        if (e.Reason != SessionSwitchReason.SessionLock && e.Reason != SessionSwitchReason.SessionUnlock) return;
        bloqueado = e.Reason == SessionSwitchReason.SessionLock; if (IsHandleCreated) BeginInvoke((Action)Vigiar);
    }
    static bool Opaca(IntPtr h) {
        long x = Win.GetWindowLongPtr(h, -20).ToInt64(); if ((x & 0xA0) != 0) return false;      // clique atravessa, ou ferramenta flutuante
        int oculta; if (Win.DwmGetWindowAttribute(h, 14, out oculta, 4) == 0 && oculta != 0) return false;
        uint c, f; byte alfa; return (x & 0x80000) == 0 || (Win.GetLayeredWindowAttributes(h, out c, out alfa, out f) && ((f & 2) == 0 || alfa == 255) && (f & 1) == 0);
    }
    // Alguma janela acima do mural tampa a área útil inteira do monitor dele?
    bool Coberto() {
        var util = Screen.FromRectangle(Bounds).WorkingArea; int n = 0;
        for (IntPtr h = Win.GetTopWindow(IntPtr.Zero); h != IntPtr.Zero && h != Handle && n++ < 2000; h = Win.GetWindow(h, 2)) {
            Win.RECT r; if (!Win.IsWindowVisible(h) || Win.IsIconic(h) || !Win.GetWindowRect(h, out r)) continue;
            if (Rectangle.FromLTRB(r.L, r.T, r.R, r.B).Contains(util) && Opaca(h)) return true;
        }
        return false;
    }
    void Vigiar() {
        if (!paginaPronta || saindo) return;
        if (!frente && (bloqueado || apagada || !Visible || Coberto())) {   // !Visible: o monitor dele sumiu
            if (cobertoDesde == DateTime.MaxValue) cobertoDesde = DateTime.Now;
            if (bloqueado || DateTime.Now - cobertoDesde > TimeSpan.FromSeconds(ESPERA)) Dormir();
        } else { cobertoDesde = DateTime.MaxValue; Acordar(); }
    }
    async void Dormir() {
        if (dormindo || !paginaPronta || web.CoreWebView2 == null) return;
        dormindo = true; tVigia.Interval = 250; web.Visible = false;   // dormindo, confere mais vezes para voltar rápido
        try { await web.CoreWebView2.TrySuspendAsync(); } catch { }
    }
    void Acordar() {
        if (!dormindo) return; dormindo = false; tVigia.Interval = 1000;
        try { web.CoreWebView2.Resume(); } catch { }
        web.Visible = true; cobertoDesde = DateTime.MaxValue;
        foreach (string j in pendentes) try { web.CoreWebView2.PostWebMessageAsJson(j); } catch (Exception e) { Pastas.Erro("pendente", e); }
        pendentes.Clear();
        if (DateTime.Now - ultima > TimeSpan.FromMinutes(5)) BeginInvoke((Action)Buscar);
    }

    /* ---- página ---- */
    async void Iniciar() {
        Posicionar();
        try {
            var amb = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Pastas.Dados, "navegador"), new CoreWebView2EnvironmentOptions { AreBrowserExtensionsEnabled = false });
            await web.EnsureCoreWebView2Async(amb); ambiente = amb;
        } catch (Exception e) { Pastas.Erro("motor web", e); saindo = true; MessageBox.Show("O Mural não conseguiu abrir o motor web do Windows (WebView2).\n\n" + e.Message, "Mural"); Application.Exit(); return; }
        var c = web.CoreWebView2; var s = c.Settings;
        s.AreDevToolsEnabled = false; s.IsStatusBarEnabled = false; s.IsZoomControlEnabled = false; s.AreBrowserAcceleratorKeysEnabled = false;
        s.IsPasswordAutosaveEnabled = false; s.IsGeneralAutofillEnabled = false; s.IsSwipeNavigationEnabled = false; s.AreHostObjectsAllowed = false;
        c.SetVirtualHostNameToFolderMapping("mural.example", Path.Combine(Pastas.App, "web"), CoreWebView2HostResourceAccessKind.DenyCors);
        c.SetVirtualHostNameToFolderMapping("fotos.example", Pastas.Fotos, CoreWebView2HostResourceAccessKind.Allow);
        c.NavigationStarting += (o, e) => { if (!e.Uri.StartsWith(ORIGEM)) e.Cancel = true; };
        c.NewWindowRequested += (o, e) => { e.Handled = true; };
        c.PermissionRequested += (o, e) => { e.State = CoreWebView2PermissionState.Deny; };
        c.ProcessFailed += (o, e) => { paginaPronta = false; Pastas.Erro("página", new Exception(e.ProcessFailedKind.ToString())); if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited) { Destroy(); } else if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited) c.Reload(); };
        c.WebMessageReceived += (o, e) => { if (e.Source.StartsWith(ORIGEM)) Ouvir(e.TryGetWebMessageAsString()); };
        c.Navigate(ORIGEM + "index.html");
        ouvinte = (g, ev, h, o1, f, t, ms) => { if (o1 == 0) Vigiar(); };
        foreach (uint ev in new uint[] { 0x3, 0xA, 0x16 }) Win.SetWinEventHook(ev, ev == 3 ? 3 : ev + 1, IntPtr.Zero, ouvinte, 0, 0, 2);   // troca de janela, arrastar, minimizar
        tAgenda.Start(); tVigia.Start();
        if (querPainel) AbrirPainel();
    }
    void Destroy() { DestroyHandle(); }

    static JavaScriptSerializer Json() { return new JavaScriptSerializer { MaxJsonLength = int.MaxValue }; }
    void Falar(object m) {
        if (!paginaPronta || web.CoreWebView2 == null) return;
        // Dormindo, a mensagem espera: só quem precisa da página na hora chama Acordar() antes.
        try { string j = Json().Serialize(m); if (dormindo) pendentes.Add(j); else web.CoreWebView2.PostWebMessageAsJson(j); } catch (Exception e) { Pastas.Erro("falar", e); }
    }
    // Recados deixados por outros programas (Tecla Mágica): um .txt cada, em Dados\entrada. Colado, o arquivo sai da fila.
    void Receber() {
        if (!paginaPronta || saindo || estadoBloqueado) return;
        try {
            string pasta = Path.Combine(Pastas.Dados, "entrada"); if (!Directory.Exists(pasta)) return;
            foreach (string a in Directory.GetFiles(pasta, "*.txt").OrderBy(x => x)) {
                string t = File.ReadAllText(a).Trim(); File.Delete(a);   // apaga antes de colar: se falhar, não repete o recado a cada segundo
                if (t.Length > 0) { Acordar(); Falar(new { t = "recado", texto = t.Length > 600 ? t.Substring(0, 600) : t }); }
            }
        } catch (Exception e) { Pastas.Erro("receber", e); }
    }
    static string Campo(Dictionary<string, object> m, string k) { object v; return m.TryGetValue(k, out v) ? v as string : null; }

    void Ouvir(string txt) {
        try {
            var m = Json().Deserialize<Dictionary<string, object>>(txt);
            switch (Campo(m, "t")) {
                case "pronto":
                    pendentes.Clear(); Acordar(); paginaPronta = true; var s = Escolhida() ?? Screen.PrimaryScreen;
                    Falar(new { t = "inicio", estado = LerEstado(), baixo = Barra(s) });
                    foreach (var a in agendas) if (!textos.ContainsKey(a.id) && File.Exists(a.Cache)) { textos[a.id] = File.ReadAllText(a.Cache); var q = File.GetLastWriteTime(a.Cache); if (q > ultima) ultima = q; }
                    MandarAgenda(true, null); Buscar(); FazerBackup();
                    if (!pref.jaAbriu) { pref.jaAbriu = true; pref.Salvar(); }
                    break;
                case "salvar": if (!estadoBloqueado) Pastas.Gravar(Pastas.Estado, new UTF8Encoding(false).GetBytes(Campo(m, "dados"))); break;
                case "foto": GuardarFoto(Campo(m, "id"), Campo(m, "b64")); break;
                case "apagarFoto":
                    string n = Campo(m, "nome") ?? ""; if (Regex.IsMatch(n, @"^[a-z0-9]+\.jpg$")) File.Delete(Path.Combine(Pastas.Fotos, n)); break;
                case "baixar": if (frente) Alternar(); break;
                case "abrirGoogle": Process.Start("https://calendar.google.com/calendar/u/0/r/settings"); break;
                case "conectar": Conectar(Campo(m, "url") ?? ""); break;
                case "desconectar":
                    string id = Campo(m, "id"); var alvo = agendas.FirstOrDefault(a => a.id == id); if (alvo == null) break;
                    agendas.Remove(alvo); textos.Remove(id); Agenda.Salvar(agendas); File.Delete(alvo.Cache); if (agendas.Count == 0) falhou = false; MandarAgenda(true, ""); break;
            }
        } catch (Exception e) { Pastas.Erro("mensagem", e); }
    }
    string LerEstado() {
        if (!File.Exists(Pastas.Estado)) return null;
        var arqs = new List<string> { Pastas.Estado };
        if (Directory.Exists(Pastas.Backup)) arqs.AddRange(Directory.GetFiles(Pastas.Backup, "mural-*.json").OrderByDescending(x => x));
        foreach (string a in arqs) try { string t = File.ReadAllText(a); if (Json().DeserializeObject(t) is Dictionary<string, object>) return t; } catch (Exception e) { Pastas.Erro("ler mural", e); }
        // Nada legível: guarda o arquivo estragado antes de começar do zero.
        try { File.Copy(Pastas.Estado, Pastas.Estado + ".estragado-" + DateTime.Now.ToString("yyyyMMddHHmmss")); } catch (Exception e) { estadoBloqueado = true; Pastas.Erro("preservar mural", e); }
        return null;
    }
    void GuardarFoto(string id, string b64) {
        string nome = null;
        try { var b = Convert.FromBase64String(b64); if (Regex.IsMatch(id, "^[a-z0-9]+$") && b.Length > 3 && b[0] == 0xFF && b[1] == 0xD8) { nome = id + ".jpg"; Pastas.Gravar(Path.Combine(Pastas.Fotos, nome), b); } } catch (Exception e) { nome = null; Pastas.Erro("foto", e); }
        Falar(new { t = "foto", id = id, nome = nome });
    }

    /* ---- agenda ---- */
    void MandarAgenda(bool comTextos, string resposta) {
        var m = new Dictionary<string, object>();
        m["t"] = "agenda"; m["agendas"] = agendas.Select(a => new { id = a.id, nome = a.nome }).ToArray(); m["falha"] = falhou; m["resposta"] = resposta;
        m["ultima"] = ultima == DateTime.MinValue ? 0 : (long)(ultima.ToUniversalTime() - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds;
        if (comTextos) m["textos"] = agendas.Where(a => textos.ContainsKey(a.id)).Select(a => textos[a.id]).ToArray();
        Falar(m);
    }
    async void Buscar() {
        if (buscando || dormindo || agendas.Count == 0 || !paginaPronta) return;
        buscando = true; bool mudou = false, falha = false;
        foreach (var a in agendas.ToArray()) {
            try {
                string t = await Task.Run(() => Agenda.Baixar(a.url)); string v;
                if (!agendas.Contains(a)) continue;
                if (!textos.TryGetValue(a.id, out v) || v != t) { textos[a.id] = t; mudou = true; Pastas.Gravar(a.Cache, Encoding.UTF8.GetBytes(t)); }
                else File.SetLastWriteTime(a.Cache, DateTime.Now);
            } catch (Exception e) { falha = true; Pastas.Erro("buscar agenda", e); }
        }
        buscando = false; falhou = falha; if (!falha) ultima = DateTime.Now;
        MandarAgenda(mudou, null);
    }
    async void Conectar(string texto) {
        Uri u; if (!Agenda.Valida(texto.Trim(), out u)) { MandarAgenda(false, "Esse não parece o endereço secreto em formato iCal. Ele começa com https://calendar.google.com/calendar/ical/ e termina em .ics"); return; }
        if (agendas.Any(a => a.url == u.AbsoluteUri)) { MandarAgenda(false, "Essa agenda já está conectada."); return; }
        try {
            string t = await Task.Run(() => Agenda.Baixar(u.AbsoluteUri));
            var n = Regex.Match(t, @"^X-WR-CALNAME:(.*?)\r?$", RegexOptions.Multiline);
            var a = new Agenda { id = Guid.NewGuid().ToString("N"), url = u.AbsoluteUri, nome = n.Success && n.Groups[1].Value.Length > 0 ? n.Groups[1].Value.Replace("\\,", ",") : "Minha agenda" };
            var nova = new List<Agenda>(agendas) { a }; Agenda.Salvar(nova); agendas = nova; textos[a.id] = t; Pastas.Gravar(a.Cache, Encoding.UTF8.GetBytes(t));
            falhou = false; ultima = DateTime.Now; MandarAgenda(true, "");
        } catch (WebException e) {
            Pastas.Erro("conectar", e); bool negou = e.Response is HttpWebResponse;
            MandarAgenda(false, negou ? "O Google recusou esse endereço. Copie de novo o endereço secreto, não o público." : "Sem conexão com o Google. Confira a internet e tente de novo.");
        } catch (Exception e) { Pastas.Erro("conectar", e); MandarAgenda(false, "Não consegui ler essa agenda. Confira o endereço e tente de novo."); }
    }

    /* ---- backup diário ---- */
    void FazerBackup() {
        string dia = DateTime.Now.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        if (pref.ultimoBackup == dia || !File.Exists(Pastas.Estado)) return;
        try {
            Directory.CreateDirectory(Pastas.Backup); File.Copy(Pastas.Estado, Path.Combine(Pastas.Backup, "mural-" + dia + ".json"), true);
            string f = Path.Combine(Pastas.Backup, "fotos"); Directory.CreateDirectory(f);
            foreach (string o in Directory.GetFiles(Pastas.Fotos, "*.jpg")) { string d = Path.Combine(f, Path.GetFileName(o)); if (!File.Exists(d)) File.Copy(o, d); }
            foreach (string v in Directory.GetFiles(Pastas.Backup, "mural-????-??-??.json").OrderByDescending(x => x).Skip(30)) File.Delete(v);
            pref.ultimoBackup = dia; pref.Salvar();
        } catch (Exception e) { Pastas.Erro("backup", e); }
    }

    /* ---- ícone perto do relógio ---- */
    const string RUN = @"Software\Microsoft\Windows\CurrentVersion\Run";
    static bool sozinhoTeste;
    static bool AbreSozinho() { if (Pastas.Teste) return sozinhoTeste; using (var k = Registry.CurrentUser.OpenSubKey(RUN)) return k != null && k.GetValue("Mural") != null; }
    static void AbrirSozinho(bool sim) {
        if (Pastas.Teste) { sozinhoTeste = sim; return; }
        using (var k = Registry.CurrentUser.CreateSubKey(RUN)) if (sim) k.SetValue("Mural", "\"" + Application.ExecutablePath + "\" --silencioso"); else k.DeleteValue("Mural", false);
    }
    static void AbrirBackup() { Directory.CreateDirectory(Pastas.Backup); Process.Start("explorer.exe", "\"" + Pastas.Backup + "\""); }
    void MontarIcone() {
        if (!pref.jaAbriu || AbreSozinho()) AbrirSozinho(true);   // regrava: versões antigas não tinham o --silencioso
        var m = new ContextMenuStrip();
        m.Opening += (s, e) => {
            e.Cancel = false; m.Items.Clear();
            m.Items.Add(new ToolStripMenuItem("Abrir o painel", null, (a, b) => AbrirPainel()) { Font = new Font(m.Font, FontStyle.Bold) });
            m.Items.Add(new ToolStripSeparator());
            m.Items.Add((frente ? "Mandar para o fundo" : "Trazer para a frente") + "\tCtrl+Alt+M", null, (a, b) => Alternar());
            m.Items.Add("Novo recado\tCtrl+Alt+N", null, (a, b) => captura.Abrir());
            m.Items.Add(pref.desligado ? "Ligar o mural" : "Desligar o mural", null, (a, b) => Ligar(pref.desligado));
            if (semAtalho.Count > 0) m.Items.Add(new ToolStripMenuItem("Atalho em uso por outro programa: " + string.Join(", ", semAtalho.ToArray())) { Enabled = false });
            m.Items.Add(new ToolStripSeparator());
            m.Items.Add("Fechar o Mural", null, (a, b) => Sair());
        };
        icone.ContextMenuStrip = m; icone.Text = "Mural"; icone.Icon = Icon ?? SystemIcons.Application; icone.Visible = true;
        icone.MouseClick += (s, e) => { if (e.Button == MouseButtons.Left) AbrirPainel(); };
    }
    async void Sair() {
        Acordar(); Falar(new { t = "gravar" }); await Task.Delay(400);
        if (painel != null && !painel.IsDisposed) painel.Close();
        saindo = true; icone.Visible = false; SystemEvents.DisplaySettingsChanged -= TelaMudou; SystemEvents.PowerModeChanged -= Energia; SystemEvents.SessionSwitch -= Sessao;
        Win.UnregisterHotKey(Handle, 1); Win.UnregisterHotKey(Handle, 2); Application.Exit();
    }
}

static class Programa {
    [STAThread] static void Main(string[] args) {
        if (args.Contains("--espera")) Thread.Sleep(3000);
        bool novo; string marca = Pastas.Teste ? "Mural.teste" : "Mural.instancia";
        using (var trava = new Mutex(true, marca, out novo))
        using (var chamado = new EventWaitHandle(false, EventResetMode.AutoReset, marca + ".painel")) {
            if (!novo) { Win.AllowSetForegroundWindow(-1); chamado.Set(); return; }     // já está aberto: só mostra o painel
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12 | (SecurityProtocolType)12288;
            Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
            Application.ThreadException += (s, e) => Pastas.Erro("geral", e.Exception);
            Pastas.Criar(); var parede = new Parede(!args.Contains("--silencioso") && !args.Contains("--espera"));
            ThreadPool.RegisterWaitForSingleObject(chamado, (o, x) => { try { parede.BeginInvoke((Action)parede.AbrirPainel); } catch (InvalidOperationException) { } }, null, -1, false);
            Application.Run(parede); GC.KeepAlive(trava);
        }
    }
}
