"use client";
// Se il cielo 3D ha un problema, mostra un messaggio (con il dettaglio, utile da segnalare) invece di far cadere la pagina.
import { Component, type ReactNode } from "react";

export class SkyBoundary extends Component<{ lang: "it" | "en"; onClose: () => void; children: ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: unknown) { return { err: e instanceof Error ? `${e.name}: ${e.message}` : String(e) }; }
  render() {
    const it = this.props.lang === "it";
    if (!this.state.err) return this.props.children;
    return (
      <div className="sky3d-full sky3d-err" role="alert">
        <p><b>{it ? "Il cielo 3D ha avuto un problema." : "The 3D sky had a problem."}</b></p>
        <p>{it ? "Puoi richiuderlo e riaprirlo. Se si ripete, segnalalo indicando questo dettaglio:" : "You can close and reopen it. If it keeps happening, please report it with this detail:"}</p>
        <p><code>{this.state.err}</code></p>
        <p><button type="button" className="btn small" onClick={() => { this.setState({ err: null }); this.props.onClose(); }}>{it ? "Chiudi" : "Close"}</button></p>
      </div>
    );
  }
}
