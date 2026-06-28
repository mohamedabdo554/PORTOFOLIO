export interface VfsNode {
  name: string
  type: 'file' | 'dir'
  content?: string
  children?: VfsNode[]
  size?: number
  modified: string
  perms: string
}

const now = new Date().toISOString().split('T')[0]

const tree: VfsNode = {
  name: '/',
  type: 'dir',
  perms: 'drwxr-xr-x',
  modified: now,
  children: [
    {
      name: 'home',
      type: 'dir', perms: 'drwxr-xr-x', modified: now,
      children: [
        {
          name: 'mohammed',
          type: 'dir', perms: 'drwx------', modified: now,
          children: [
            { name: 'About_Mohammed.txt', type: 'file', perms: '-rw-r--r--', modified: now, size: 1024, content: `Mohammed — Senior Full-Stack Engineer
──────────────────────────────────────
Specialized in building scalable, real-time architectures,
full-stack systems, and business automation pipelines.

Passionate about converting complex business logic (PRDs)
into high-performance web and mobile applications.

Core Philosophy:
  "Clean Code, Scalable Architecture, 100% Client Satisfaction."

15+ years of hands-on engineering across the full stack.

Email: mohammed@dev-os.io
Tech Stack: React, TypeScript, Node.js, Laravel, Rust, Supabase, Flutter` },
            { name: 'Tech_Stack.sys', type: 'file', perms: '-rw-r--r--', modified: now, size: 768, content: `[ENGINE PROFICIENCY REPORT]
═══════════════════════════════

Backend Engines:
  Laravel (PHP)      ████████████████░  85%
  Node.js            ████████████████░  88%
  RESTful APIs       █████████████████  92%
  Webhooks           ███████████████░░  80%

Frontend Interfaces:
  React.js           █████████████████  90%
  TypeScript         ████████████████░  86%

Databases:
  Supabase           ███████████████░░  78%
  PostgreSQL         ████████████████░  82%
  Redis              ██████████████░░░  72%

Mobile:
  Flutter (Dart)     ██████████████░░░  74%` },
            { name: 'Download_CV.pdf', type: 'file', perms: '-rw-r--r--', modified: now, size: 15360, content: '[ENCRYPTED PAYLOAD] — Download via System Downloader on desktop.' },
            {
              name: 'Projects',
              type: 'dir', perms: 'drwxr-xr-x', modified: now,
              children: [
                { name: 'smart-qr-menu', type: 'dir', perms: 'drwxr-xr-x', modified: now, children: [
                  { name: 'README.md', type: 'file', perms: '-rw-r--r--', modified: now, size: 340, content: `# Smart QR Menu & Real-Time Ordering System\n\nA real-time QR-based menu and ordering platform.\n\nFeatures:\n- QR code scanning for menu access\n- Real-time order transmission to kitchen\n- Live order status tracking\n- Multi-device synchronization\n\nTech: React, TypeScript, WebSocket, Node.js` },
                  { name: 'server.ts', type: 'file', perms: '-rw-r--r--', modified: now, size: 2800, content: `// WebSocket server for real-time order relay\nimport { WebSocketServer } from 'ws';\n\nconst wss = new WebSocketServer({ port: 8080 });\n\nwss.on('connection', (ws) => {\n  ws.on('message', (data) => {\n    // Relay order to kitchen\n    wss.clients.forEach(client => {\n      if (client !== ws && client.readyState === WebSocket.OPEN) {\n        client.send(data);\n      }\n    });\n  });\n});` },
                ]},
                { name: 'hehia-care', type: 'dir', perms: 'drwxr-xr-x', modified: now, children: [
                  { name: 'README.md', type: 'file', perms: '-rw-r--r--', modified: now, size: 360, content: `# Hehia Care CRM — Medical Dashboard\n\nA comprehensive medical practice management system.\n\nFeatures:\n- Real-time patient queue management\n- Doctor availability toggling\n- Patient intake rate monitoring\n- Data permission access logging\n\nLive Demo: https://hihya-care.vercel.app\n\nTech: React, TypeScript, Canvas API, Supabase` },
                ]},
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'etc',
      type: 'dir', perms: 'drwxr-xr-x', modified: now,
      children: [
        { name: 'os-release', type: 'file', perms: '-rw-r--r--', modified: now, size: 120, content: `NAME="Mohammed OS"\nVERSION="2.0.4"\nID=mohammed-os\nBUILD_ID=2026.06.27\nKERNEL="React 19 + Vite 8"\nARCH=x86_64` },
        { name: 'hostname', type: 'file', perms: '-rw-r--r--', modified: now, size: 14, content: 'dev-os' },
      ],
    },
    {
      name: 'tmp',
      type: 'dir', perms: 'drwxrwxrwt', modified: now, children: [],
    },
    {
      name: 'usr',
      type: 'dir', perms: 'drwxr-xr-x', modified: now,
      children: [
        {
          name: 'bin',
          type: 'dir', perms: 'drwxr-xr-x', modified: now,
          children: [
            { name: 'neofetch', type: 'file', perms: '-rwxr-xr-x', modified: now, size: 200, content: '#!/bin/bash\necho "Mohammed OS 2.0.4 - React 19 + Vite 8"' },
            { name: 'whoami', type: 'file', perms: '-rwxr-xr-x', modified: now, size: 30, content: '#!/bin/bash\necho "mohammed"' },
          ],
        },
      ],
    },
  ],
}

export function findNode(path: string, node: VfsNode = tree): VfsNode | null {
  const parts = path.replace(/^\/+/, '').split('/').filter(Boolean)
  let current = node
  for (const part of parts) {
    if (current.type !== 'dir' || !current.children) return null
    const child = current.children.find(c => c.name === part)
    if (!child) return null
    current = child
  }
  return current
}

export function resolvePath(cwd: string, raw: string): string {
  const parts = (cwd + '/' + raw).split('/').filter(Boolean)
  const resolved: string[] = []
  for (const p of parts) {
    if (p === '.') continue
    if (p === '..') { resolved.pop(); continue }
    resolved.push(p)
  }
  return '/' + resolved.join('/')
}

export function cmdLs(cwd: string, args: string): string[] {
  const target = args ? resolvePath(cwd, args) : cwd
  const node = findNode(target)
  if (!node) return [`ls: cannot access '${args || cwd}': No such file or directory`]
  if (node.type === 'file') return [node.name]
  if (!node.children || node.children.length === 0) return ['(empty)']
  return node.children.map(c => {
    const icon = c.type === 'dir' ? '📁' : '📄'
    const size = c.size ? `${c.size}B`.padStart(6) : '     '
    return `${icon}  ${c.perms}  ${size}  ${c.name}`
  })
}

export function cmdCat(cwd: string, args: string): string[] {
  if (!args) return ['cat: missing operand']
  const target = resolvePath(cwd, args)
  const node = findNode(target)
  if (!node) return [`cat: ${args}: No such file or directory`]
  if (node.type === 'dir') return [`cat: ${args}: Is a directory`]
  return (node.content || '(empty)').split('\n')
}

export function cmdTree(cwd: string, args: string): string[] {
  const target = args ? resolvePath(cwd, args) : cwd
  const node = findNode(target)
  if (!node) return [`tree: ${args || cwd}: No such file or directory`]
  if (node.type === 'file') return [node.name]
  const lines: string[] = [node.name]
  function walk(n: VfsNode, prefix: string) {
    if (!n.children) return
    n.children.forEach((child, i) => {
      const isLast = i === n.children!.length - 1
      const connector = isLast ? '└── ' : '├── '
      lines.push(prefix + connector + child.name)
      if (child.type === 'dir') {
        walk(child, prefix + (isLast ? '    ' : '│   '))
      }
    })
  }
  walk(node, '')
  return lines
}

export function cmdPwd(cwd: string): string {
  return cwd
}

export function cmdCd(cwd: string, args: string): { cwd: string; error?: string } {
  if (!args) return { cwd: '/home/mohammed' }
  const target = resolvePath(cwd, args)
  const node = findNode(target)
  if (!node) return { cwd, error: `cd: ${args}: No such file or directory` }
  if (node.type === 'file') return { cwd, error: `cd: ${args}: Not a directory` }
  return { cwd: target }
}

export function cmdHelp(): string[] {
  return [
    '━━━  VFS Commands  ━━━',
    '',
    '  ls [path]     —  List directory contents',
    '  cat <file>    —  Display file contents',
    '  tree [path]   —  Show directory tree',
    '  pwd           —  Print working directory',
    '  cd <path>     —  Change directory',
    '  neofetch      —  Display system info',
    '  whoami        —  Current user',
    '  mkdir <name>  —  Create directory',
    '  touch <file>  —  Create/update file',
    '  rm <path>     —  Remove file or directory',
    '',
    'Built-in OS commands:',
    '  about, skills, projects, contact, clear, help',
  ]
}

export function cmdNeofetch(): string[] {
  return [
    '       ████████████        ',
    '     ██            ██      ',
    '    ██  ████████    ██     ',
    '   ██  ██      ██   ██     ',
    '   ██  ██████████   ██     ',
    '   ██              ██      ',
    '    ██            ██       ',
    '     ██████████████         ',
    '                            ',
    '  Mohammed OS 2.0.4        ',
    '  Kernel: React 19 + Vite 8',
    '  Uptime: 15+ years        ',
    '  Shell: AI Terminal v2    ',
    '  CPU: Full-Stack Engine   ',
    '  Memory: 64GB DDR5        ',
    '  Theme: Cyber Neon Dark   ',
  ]
}

export function cmdWhoami(): string[] {
  return ['mohammed']
}

function findParent(path: string): { parent: VfsNode; name: string } | null {
  const parts = path.replace(/^\/+/, '').split('/').filter(Boolean)
  if (parts.length === 0) return null
  const name = parts.pop()!
  const parent = findNode('/' + parts.join('/'))
  if (!parent || parent.type !== 'dir') return null
  return { parent, name }
}

export function cmdMkdir(cwd: string, args: string): string[] {
  if (!args) return ['mkdir: missing operand']
  const target = resolvePath(cwd, args)
  const existing = findNode(target)
  if (existing) return [`mkdir: cannot create directory '${args}': File exists`]
  const result = findParent(target)
  if (!result) return [`mkdir: cannot create directory '${args}': No such file or directory`]
  result.parent.children!.push({
    name: result.name,
    type: 'dir',
    perms: 'drwxr-xr-x',
    modified: new Date().toISOString().split('T')[0],
    children: [],
  })
  return [`Directory created: ${target}`]
}

export function cmdTouch(cwd: string, args: string): string[] {
  if (!args) return ['touch: missing operand']
  const target = resolvePath(cwd, args)
  const existing = findNode(target)
  if (existing) {
    existing.modified = new Date().toISOString().split('T')[0]
    return [`Updated: ${target}`]
  }
  const result = findParent(target)
  if (!result) return [`touch: cannot touch '${args}': No such file or directory`]
  result.parent.children!.push({
    name: result.name,
    type: 'file',
    perms: '-rw-r--r--',
    modified: new Date().toISOString().split('T')[0],
    size: 0,
    content: '',
  })
  return [`File created: ${target}`]
}

export function cmdRm(cwd: string, args: string): string[] {
  if (!args) return ['rm: missing operand']
  const target = resolvePath(cwd, args)
  if (target === '/') return ['rm: cannot remove root directory']
  const node = findNode(target)
  if (!node) return [`rm: cannot remove '${args}': No such file or directory`]
  const result = findParent(target)
  if (!result) return [`rm: cannot remove '${args}': Permission denied`]
  const idx = result.parent.children!.findIndex(c => c.name === result.name)
  if (idx === -1) return [`rm: cannot remove '${args}': No such file or directory`]
  result.parent.children!.splice(idx, 1)
  return [`Removed: ${target}`]
}
