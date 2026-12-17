import { Fragment } from "react";
import { INSTALL_COMMAND } from "@/lib/site";

/**
 * The install command, set so that a line may end after a slash of the
 * address or before the pipe, and nowhere else (not at the hyphen of
 * "aethera-next"). Selected and copied it is the command, character for
 * character: a line-break opportunity is not text.
 */
const PIECES = INSTALL_COMMAND.split(/(?<=\/)(?=[^/])|(?= \| )/);

export default function CommandText() {
  return (
    <>
      {PIECES.map((piece, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          <span className="whitespace-nowrap">{piece}</span>
        </Fragment>
      ))}
    </>
  );
}
