import { Key } from "@/components/pixel/props";
import { Art, Decor, Torch } from "@/components/pixel/Scenery";
import Approve from "./Approve";

/**
 * Who may do what, as the panel's README has it. Choosing a role shows its
 * rights: radio buttons and CSS, no script.
 */
const rights = [
  "Manage the project and its members",
  "Start, stop, console, files, backups",
  "Turn a blueprint into a server",
  "See the project and its servers",
] as const;

const roles = [
  { id: "admin", label: "Owner, Admin", may: [true, true, true, true] },
  { id: "manager", label: "Manager", may: [false, true, true, true] },
  { id: "viewer", label: "Viewer", may: [false, false, false, true] },
] as const;

function Roles() {
  return (
    <form className="pane roles p-4 sm:p-5" data-theme="dark" aria-label="A piece of the panel: the roles of a project">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-base font-semibold">Members</span>
        <span className="pane-quiet text-xs">Friends SMP</span>
      </div>

      <fieldset className="mt-4">
        <legend className="sr-only">Role</legend>
        <div className="segments">
          {roles.map((role) => (
            <label key={role.id}>
              <input type="radio" name="role" value={role.id} defaultChecked={role.id === "manager"} className="sr-only" />
              <span>{role.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4" aria-live="polite">
        {roles.map((role) => (
          <ul key={role.id} className="rights" data-for={role.id}>
            {rights.map((right, i) => (
              <li key={right} data-may={role.may[i] ? "" : undefined}>
                <Key held={role.may[i]} className="[--px:3px]" />
                <span>
                  <span className="sr-only">{role.may[i] ? "May: " : "May not: "}</span>
                  {right}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </form>
  );
}

function Channel() {
  return (
    <div className="pane p-4 sm:p-5" data-theme="dark" role="group" aria-label="An example: what the bot posts in a Discord channel">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-base font-semibold"># server-status</span>
        <span className="pane-quiet text-xs">Discord</span>
      </div>
      <ul className="mt-3 grid gap-3">
        <li className="post">
          <span className="post-bar" data-state="running" aria-hidden="true" />
          <div>
            <div className="font-medium">survival started</div>
            <div className="pane-quiet text-xs">Friends SMP</div>
          </div>
        </li>
        <li className="post">
          <span className="post-bar" aria-hidden="true" />
          <div>
            <div className="font-medium">Backup created for survival</div>
            <div className="pane-quiet text-xs">world, config, plugins</div>
          </div>
        </li>
        <li className="post">
          <span className="post-bar" data-state="starting" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-medium">moss_fox tried to join and is not on the whitelist</div>
            <div className="mt-2">
              <Approve />
            </div>
          </div>
        </li>
      </ul>
    </div>
  );
}

export default function Team() {
  return (
    <section id="team" className="layer layer-stone-deep pb-section" aria-labelledby="team-title">
      <Decor className="right-[6%] top-28 hidden lg:block">
        <Art tile="cave-dry" />
      </Decor>
      <Torch ground="stone-deep" className="right-[27%] top-14 hidden xl:block" />
      <div className="wrap">
        <div className="rule" aria-hidden="true" />
        <h2 id="team-title" className="title-2 max-w-3xl pt-section">
          Hand out the server, keep the keys.
        </h2>
        <p className="mt-5 max-w-(--container-prose) text-lead text-quiet">
          Servers live in projects. Invite your friends into one and give each a role; nobody needs a login to the
          machine.
        </p>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-2 lg:gap-8">
          <div>
            <Roles />
            <p className="mt-4 px-1 text-quiet">
              Finer than roles: each member&apos;s rights to start, stop, console, files, backups and settings can
              be set server by server. A blueprint is a server template with a RAM cap, so a manager can make a
              server without asking for more.
            </p>
          </div>
          <div>
            <Channel />
            <p className="mt-4 px-1 text-quiet">
              Link a project to your Discord server, and a bot reports starts, stops, crashes and backups, relays
              the chat, and lets you approve whitelist requests right there.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
