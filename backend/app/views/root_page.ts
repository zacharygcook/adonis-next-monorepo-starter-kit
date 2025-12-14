type RootPageProps = {
  environment: string
  nodeVersion: string
  uptimeSeconds: number
  startedAt: string
}

export function renderRootPage({
  environment,
  nodeVersion,
  uptimeSeconds,
  startedAt,
}: RootPageProps) {
  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>API Server</title>
        <style>
          :root {
            color-scheme: dark;
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2rem;
            background: #0c0c12 radial-gradient(circle at 20% 20%, #191927 0, transparent 35%), radial-gradient(circle at 80% 0%, #1f1f32 0, transparent 30%);
            color: #e7e8ee;
            font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            padding: 2rem 1.5rem 2.8rem;
          }
          h1 {
            margin: 0;
            font-size: clamp(1.8rem, 2vw + 1rem, 2.4rem);
            letter-spacing: 0.04em;
          }
          .icon {
            font-size: 4rem;
            margin-bottom: 0.5rem;
          }
          .stats {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.06);
            border-radius: 12px;
            padding: 0.9rem 1.1rem;
            width: min(520px, 92vw);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
            font-size: 0.85rem;
            opacity: 0.82;
          }
          .stats h2 {
            margin: 0 0 0.2rem 0;
            font-size: 0.88rem;
            letter-spacing: 0.01em;
            text-transform: uppercase;
            opacity: 0.68;
          }
          .stats ul {
            list-style: none;
            margin: 0;
            padding: 0;
            display: grid;
            gap: 0.3rem;
          }
          .stats li {
            display: flex;
            justify-content: space-between;
            gap: 0.6rem;
            font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", "Courier New", monospace;
            font-size: 0.8rem;
            color: #c8cadd;
          }
          .stats li span.label {
            opacity: 0.55;
          }
          @media (max-width: 600px) {
            body { padding: 1.5rem; }
          }
        </style>
      </head>
      <body>
        <div class="icon">&#9881;</div>
        <h1>API Server</h1>
        <section class="stats" aria-label="Server status">
          <h2>Server Status</h2>
          <ul>
            <li><span class="label">Status</span><span>Running</span></li>
            <li><span class="label">Environment</span><span>${environment}</span></li>
            <li><span class="label">Node.js</span><span>${nodeVersion}</span></li>
            <li><span class="label">Uptime</span><span>${uptimeSeconds}s</span></li>
            <li><span class="label">Started</span><span>${startedAt}</span></li>
          </ul>
        </section>
      </body>
    </html>
  `
}
