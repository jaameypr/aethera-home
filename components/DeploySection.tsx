import { Info, Globe, Shield, Cloud } from "lucide-react";

const commands = [
  {
    cmd: "docker compose -f docker-compose.prod.yml up -d",
    desc: "Start (or recreate) the panel and MongoDB in the background.",
  },
  {
    cmd: "docker compose -f docker-compose.prod.yml logs -f",
    desc: "Tail live logs from the running containers.",
  },
  {
    cmd: "docker compose -f docker-compose.prod.yml pull",
    desc: "Pull the latest image for your chosen tag — then re-run up -d to apply it.",
  },
  {
    cmd: "docker compose -f docker-compose.prod.yml down",
    desc: "Stop and remove the panel and database containers. Your data on disk is preserved.",
  },
  {
    cmd: "./cloudflared-setup.sh --remove",
    desc: "Reopen the host port and tear down the Cloudflare tunnel overlay (if you set one up).",
  },
];

const exposeOptions = [
  {
    icon: <Globe className="w-4 h-4" />,
    title: "Published on the host",
    desc: "Serve the panel straight on a host port — http://host:3000, ready immediately.",
  },
  {
    icon: <Shield className="w-4 h-4" />,
    title: "Behind your reverse proxy",
    desc: "Bind to 127.0.0.1 only and front it with Caddy or nginx for your own TLS.",
  },
  {
    icon: <Cloud className="w-4 h-4" />,
    title: "Cloudflare Tunnel",
    desc: "Public HTTPS with no open port — paste a tunnel token and the installer wires it up.",
  },
];

export default function DeploySection() {
  return (
    <section className="py-20 px-6 border-t border-[#27272A]">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#D4D4D8] mb-4">
            One command. Everything handled.
          </h2>
          <p className="text-[#71717A] text-lg max-w-2xl mx-auto">
            Aethera ships a one-line installer that pulls a pre-built image straight from the GitHub
            Container Registry —{" "}
            <span className="text-[#D4D4D8]">no clone, no source build, no manual compose.</span>{" "}
            Run it on any host with Docker and the panel is live.
          </p>
        </div>

        {/* Terminal code block */}
        <div className="bg-[#09090B] border border-[#27272A] rounded-xl overflow-hidden mb-5">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-[#27272A] bg-[#18181B]">
            <div className="w-3 h-3 rounded-full bg-red-500/50" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
            <div className="w-3 h-3 rounded-full bg-green-500/50" />
            <span className="ml-2 text-xs text-[#71717A] font-mono">bash</span>
          </div>
          <div className="p-6 font-mono text-sm space-y-1 overflow-x-auto">
            <div className="text-[#71717A] select-none">
              # Install Aethera — pulls the pre-built image, no clone needed
            </div>
            <div className="flex flex-wrap gap-x-1.5 whitespace-nowrap">
              <span className="text-[#22C55E]">curl -fsSL</span>
              <span className="text-[#D4D4D8]">
                https://raw.githubusercontent.com/jaameypr/aethera-next/master/install.sh
              </span>
              <span className="text-[#71717A]">|</span>
              <span className="text-[#7C3AED]">bash</span>
            </div>
          </div>
        </div>

        {/* "That's it" explanation card */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-6 mb-8 text-sm text-[#71717A] leading-relaxed">
          <span className="text-[#D4D4D8] font-semibold">That&apos;s it.</span> The installer checks
          for <code className="text-[#22C55E] font-mono">Docker</code> and{" "}
          <code className="text-[#22C55E] font-mono">Compose v2</code>, creates an{" "}
          <code className="text-[#22C55E] font-mono">./aethera</code> directory, downloads{" "}
          <code className="text-[#22C55E] font-mono">docker-compose.prod.yml</code> and{" "}
          <code className="text-[#22C55E] font-mono">.env.example</code>, then generates a
          cryptographically random <code className="text-[#22C55E] font-mono">JWT_SECRET</code> and{" "}
          <code className="text-[#22C55E] font-mono">MONGO_PASS</code> with{" "}
          <code className="text-[#22C55E] font-mono">openssl</code>. It creates the data
          directories, pulls the image, and brings up the app and MongoDB with{" "}
          <code className="text-[#22C55E] font-mono">docker compose up -d</code>. The panel is ready
          at <code className="text-[#7C3AED] font-mono">http://localhost:3000</code> and the{" "}
          <code className="text-[#7C3AED] font-mono">/setup</code> wizard walks you through creating
          the admin account.
        </div>

        {/* Exposure options */}
        <h3 className="text-base font-semibold text-[#D4D4D8] mb-3">
          Pick how you reach it — the installer asks
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {exposeOptions.map((opt) => (
            <div
              key={opt.title}
              className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 flex flex-col gap-3 hover:border-[#7C3AED]/40 transition-colors"
            >
              <div className="w-8 h-8 rounded-md bg-[#7C3AED]/10 border border-[#7C3AED]/20 flex items-center justify-center text-[#7C3AED]">
                {opt.icon}
              </div>
              <h4 className="text-sm font-semibold text-[#D4D4D8]">{opt.title}</h4>
              <p className="text-[#71717A] text-sm leading-relaxed">{opt.desc}</p>
            </div>
          ))}
        </div>

        {/* Command reference table */}
        <h3 className="text-base font-semibold text-[#D4D4D8] mb-3">Managing your install</h3>
        <div className="border border-[#27272A] rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#18181B] border-b border-[#27272A]">
                <th className="text-left px-5 py-3 text-[#71717A] font-medium whitespace-nowrap">
                  Command
                </th>
                <th className="text-left px-5 py-3 text-[#71717A] font-medium">What it does</th>
              </tr>
            </thead>
            <tbody>
              {commands.map((row, i) => (
                <tr
                  key={row.cmd}
                  className={`border-t border-[#27272A] hover:bg-[#18181B] transition-colors ${
                    i === 0 ? "border-t-0" : ""
                  }`}
                >
                  <td className="px-5 py-3.5 font-mono text-[#7C3AED] whitespace-nowrap align-top">
                    {row.cmd}
                  </td>
                  <td className="px-5 py-3.5 text-[#71717A] leading-relaxed">{row.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Release channel callout */}
        <div className="mt-5 flex gap-4 p-5 bg-[#18181B] border border-[#22C55E]/20 rounded-xl">
          <div className="shrink-0 mt-0.5 text-[#22C55E]">
            <Info className="w-4 h-4" />
          </div>
          <p className="text-sm text-[#71717A] leading-relaxed">
            <span className="text-[#D4D4D8] font-medium">Pick a release channel. </span>
            The image lives at{" "}
            <code className="text-[#22C55E] font-mono">ghcr.io/jaameypr/aethera-next</code>. Set{" "}
            <code className="text-[#22C55E] font-mono">AETHERA_TAG</code> to{" "}
            <code className="text-[#22C55E] font-mono">latest</code> (stable, the default),{" "}
            <code className="text-[#22C55E] font-mono">edge</code> (newest{" "}
            <code className="text-[#22C55E] font-mono">master</code> build), or{" "}
            <code className="text-[#22C55E] font-mono">experimental</code> — the installer pins your
            choice into <code className="text-[#22C55E] font-mono">.env</code>. Building from source?
            Contributors can clone the repo and run{" "}
            <code className="text-[#22C55E] font-mono">./run.sh up</code> to build the image locally.
          </p>
        </div>
      </div>
    </section>
  );
}
