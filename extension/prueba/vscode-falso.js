// Un `vscode` de mentira: lo justo para cargar los módulos de la extensión y
// ejercitarlos fuera del editor. Apunta todo lo que le piden en `registrado`,
// para poder afirmar sobre ello.

const registrado = {
  comandos: [],
  vistas: [],
  ejecutados: [],
  ajustes: { global: {}, workspace: {} },
  mensajes: [],
  abiertos: [],
  barraEstado: [],
  portapapeles: null,
  // Quién escucha los cambios de ajustes, para poder cambiar uno con la barra
  // abierta (decisión 158).
  alCambiarAjustes: [],
  alCambiarCarpetas: [],
  // Quién escucha cuando el editor pasa a confiar en la carpeta (decisión 195).
  alConfiar: [],
  // Las pestañas con una página que abre la barra: la foto en grande (decisión 197).
  pestanas: [],
  // Las pestañas con un programa dentro: Codex trabajando en un encargo (decisión 206).
  terminales: [],
  // Lo que se enseña mientras algo trabaja: Codex por detrás (decisión 207).
  progresos: [],
};

// Lo que las pruebas pueden cambiar antes de llamar.
const guion = {
  comandosDeClaude: ['claude-vscode.editor.open', 'claude-vscode.primaryEditor.open', 'claude-vscode.focus', 'claude-vscode.editor.openLast'],
  eleccion: undefined,      // qué devuelve showQuickPick / showWarningMessage
  escrito: undefined,       // qué devuelve showInputBox
  // Una entrevista entera, en orden. Cada respuesta se consume al preguntar:
  // en un menú se busca la opción cuyo rótulo coincida, y en una caja de texto
  // se devuelve tal cual. Sirve para el wizard, que hace seis preguntas
  // seguidas; `eleccion` y `escrito` solo saben contestar una.
  respuestas: null,
  ficheros: [],             // qué devuelve showOpenDialog
  rechazaAjuste: () => false,
  extensionesInstaladas: ['anthropic.claude-code'],
  // Dónde está cada extensión instalada (`extensionPath`), si la prueba lo necesita.
  rutasDeExtensiones: {},
  comandosDeCodex: ['chatgpt.openSidebar', 'chatgpt.addToThread'],
  raiz: null,
  confianza: false,         // vscode.workspace.isTrusted
  // Más carpetas abiertas en la misma ventana, detrás de `raiz`.
  otrasRaices: [],
  // La sesión de GitHub del editor. null = no ha entrado; un objeto = dentro.
  sesionGitHub: null,
};

const uri = (p) => ({ fsPath: p, path: p, toString: () => p });

const OBJETIVO = { 1: 'global', 2: 'workspace' };

module.exports = {
  registrado,
  guion,

  Uri: { joinPath: (base, ...p) => uri([base.fsPath, ...p].join('/')), parse: uri, file: uri },
  ConfigurationTarget: { Global: 1, Workspace: 2, WorkspaceFolder: 3 },
  ExtensionMode: { Production: 1, Development: 2, Test: 3 },
  StatusBarAlignment: { Left: 1, Right: 2 },
  ProgressLocation: { Window: 10, Notification: 15 },
  ThemeColor: class { constructor(id) { this.id = id; } },
  ViewColumn: { Active: -1, Beside: -2, One: 1, Two: 2 },
  TerminalLocation: { Panel: 1, Editor: 2 },

  window: {
    createOutputChannel: () => ({
      appendLine: (l) => registrado.mensajes.push(l), clear() {}, show() {}, dispose() {},
    }),
    // Una pestaña con una página dentro. Apunta lo que se le manda, y deja a la
    // prueba hablar por la página (`recibir`) y cerrarla (`dispose`).
    createWebviewPanel: (tipo, titulo, columna, opciones) => {
      const oyentes = { mensaje: [], cerrar: [] };
      const pestana = {
        tipo,
        title: titulo,
        columna,
        opciones,
        visible: true,
        reveladas: 0,
        cerrada: false,
        enviados: [],
        webview: {
          html: '',
          cspSource: 'vscode-falso:',
          asWebviewUri: (u) => u,
          postMessage: async (m) => { pestana.enviados.push(m); return true; },
          onDidReceiveMessage: (f) => { oyentes.mensaje.push(f); return { dispose() {} }; },
        },
        reveal() { pestana.reveladas += 1; },
        onDidDispose: (f) => { oyentes.cerrar.push(f); return { dispose() {} }; },
        recibir: (m) => Promise.all(oyentes.mensaje.map((f) => f(m))),
        dispose() { pestana.cerrada = true; oyentes.cerrar.forEach((f) => f()); },
      };
      registrado.pestanas.push(pestana);
      return pestana;
    },
    registerWebviewViewProvider: (id, proveedor) => {
      registrado.vistas.push(id);
      registrado.proveedor = proveedor;
      return { dispose() {} };
    },
    createStatusBarItem: () => {
      const item = { text: '', tooltip: '', command: '', visible: false, show() { this.visible = true; }, hide() { this.visible = false; }, dispose() {} };
      registrado.barraEstado.push(item);
      return item;
    },
    // Una pestaña con un programa: apunta con qué se abrió y si se enseñó.
    createTerminal: (opciones) => {
      const pestana = { opciones, mostrada: false, show() { this.mostrada = true; }, dispose() {} };
      registrado.terminales.push(pestana);
      return pestana;
    },
    showInformationMessage: async (m) => { registrado.mensajes.push(`INFO ${m}`); return typeof guion.eleccion === 'function' ? guion.eleccion(m) : guion.eleccion; },
    showWarningMessage: async (m) => { registrado.mensajes.push(`WARN ${m}`); return guion.eleccion; },
    showErrorMessage: async (m) => { registrado.mensajes.push(`ERROR ${m}`); return undefined; },
    showQuickPick: async (opciones) => {
      registrado.quickPick = opciones;
      if (!guion.respuestas || !guion.respuestas.length) return guion.eleccion;

      const toca = guion.respuestas.shift();
      const lista = await opciones;
      const elegida = lista.find((o) => o && o.label === toca)
        || lista.find((o) => o && typeof o.label === 'string' && o.label.includes(toca));
      if (!elegida) throw new Error(`el guion responde "${toca}" y no hay ninguna opción así: ${lista.map((o) => o.label).join(' · ')}`);
      return elegida;
    },
    showInputBox: async () => {
      if (!guion.respuestas || !guion.respuestas.length) return guion.escrito;
      return guion.respuestas.shift();
    },
    showOpenDialog: async () => (guion.ficheros.length ? guion.ficheros.map(uri) : undefined),
    withProgress: async (opciones, tarea) => { registrado.progresos.push(opciones); return tarea({ report() {} }); },
  },

  // El proveedor de sesiones del editor. `silent` mira sin molestar y
  // `createIfNone` abre el diálogo: el falso lo simula devolviendo lo que diga
  // el guion, y si no hay nada y se pide crearla, se comporta como un "cancelar"
  // (que en el editor de verdad llega como excepción).
  authentication: {
    getSession: async (proveedor, _permisos, opciones = {}) => {
      if (proveedor !== 'github') return undefined;
      if (guion.sesionGitHub) return guion.sesionGitHub;
      if (opciones.createIfNone) throw new Error('el usuario canceló');
      return undefined;
    },
  },

  commands: {
    registerCommand: (id, fn) => { registrado.comandos.push(id); registrado[id] = fn; return { dispose() {} }; },
    executeCommand: async (id, ...args) => { registrado.ejecutados.push({ id, args }); },
    getCommands: async () => ['workbench.action.reloadWindow', ...guion.comandosDeClaude, ...guion.comandosDeCodex],
  },

  RelativePattern: class { constructor(base, patron) { this.base = base; this.pattern = patron; registrado.vigilado = patron; } },

  workspace: {
    // Sin confianza, salvo que la prueba la dé: así la activación no se pone a
    // arreglar sola la empresa de mentira en mitad de otras pruebas (P9).
    get isTrusted() { return guion.confianza; },
    get workspaceFolders() {
      if (!guion.raiz) return undefined;
      const nombre = (p) => p.split(/[\\/]/).filter(Boolean).pop();
      return [guion.raiz, ...guion.otrasRaices].map((p, index) => ({ uri: uri(p), name: nombre(p), index }));
    },
    onDidChangeWorkspaceFolders: (oyente) => { registrado.alCambiarCarpetas.push(oyente); return { dispose() {} }; },
    onDidGrantWorkspaceTrust: (oyente) => { registrado.alConfiar.push(oyente); return { dispose() {} }; },
    onDidChangeConfiguration: (oyente) => { registrado.alCambiarAjustes.push(oyente); return { dispose() {} }; },
    createFileSystemWatcher: (patron) => {
      const oyentes = { crear: null, cambiar: null, borrar: null };
      registrado.vigia = {
        patron: patron.pattern,
        // Para poder disparar un cambio desde la prueba.
        disparar: (ruta) => oyentes.cambiar && oyentes.cambiar(uri(ruta)),
      };
      return {
        onDidCreate: (f) => { oyentes.crear = f; },
        onDidChange: (f) => { oyentes.cambiar = f; },
        onDidDelete: (f) => { oyentes.borrar = f; },
        dispose() {},
      };
    },
    getConfiguration: () => ({
      get: (clave) => (clave in registrado.ajustes.workspace
        ? registrado.ajustes.workspace[clave]
        : registrado.ajustes.global[clave]),
      inspect: (clave) => ({
        globalValue: registrado.ajustes.global[clave],
        workspaceValue: registrado.ajustes.workspace[clave],
        // Un valor de fábrica cualquiera pero distinguible: lo que importa es
        // que la extensión lo lea de aquí y no se lo invente.
        defaultValue: `FÁBRICA:${clave}`,
      }),
      update: async (clave, valor, objetivo) => {
        if (guion.rechazaAjuste(clave, objetivo)) throw new Error(`${clave} no admite ese ámbito`);
        const donde = registrado.ajustes[OBJETIVO[objetivo] || 'global'];
        if (valor === undefined) delete donde[clave];
        else donde[clave] = valor;
      },
    }),
  },

  extensions: {
    getExtension: (id) => (guion.extensionesInstaladas.includes(id)
      ? { id, isActive: true, ...(guion.rutasDeExtensiones[id] ? { extensionPath: guion.rutasDeExtensiones[id] } : {}) }
      : undefined),
  },

  env: {
    clipboard: { writeText: async (t) => { registrado.portapapeles = t; } },
    // `enlaceFalla` deja probar lo que pasa cuando nadie recoge el enlace: es
    // el caso en el que los comandos tienen que entrar de repuesto.
    openExternal: async (u) => {
      registrado.abiertos.push(u.fsPath || u.toString());
      return !guion.enlaceFalla;
    },
  },
};
