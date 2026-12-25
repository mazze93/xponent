# Xponent

[GPL-3.0-or-later](LICENSE) · [Notices and source](NOTICE.md) · [Get the app](https://github.com/mazze93/xponent/releases)

## Torq revival

The primary build is the standalone two-deck lab. It runs locally and includes three effects slots per deck. Hardware calibration, audio isolation, visual fidelity and release signing remain open. No original Torq binaries are included.

## Open the controller bench on macOS

From the repository root with desktop Chrome installed, run

```sh
open -a "Google Chrome" "$PWD/portable/Xponent.html"
```

Leave speakers disconnected. Check **Capture only**, click **Connect MIDI** and choose the Xponent control input. Follow [the bench sequence](portable/START.md). Save the trace and check the download before clearing it. Start Claude Code from the repository root for the [hardware handoff](CLAUDE.md). No Mixxx install, Docker or Node is needed for this browser path.

## Builds and tests

- [Portable lab CI](../../actions/workflows/portable.yml) builds the two-file USB edition with Docker and runs the browser tests with silent buffers. It also packages Electron on Windows x64 and both Mac architectures and runs launch and transport checks. The desktop artifacts are experimental and lack publisher signing.
- To reproduce the browser check with Docker BuildKit, Chrome, Python and Playwright installed, run `docker build --output type=local,dest=usb portable` followed by `python3 smoke.py`.
- For a local capture, run `python3 Tests/trace.py ~/Downloads/Xponent-trace.json`. Raw traces stay local. Playback and hardware calibration require separate verification.
- The files Mac.command and Windows.cmd install **only** the optional Mixxx mapping below. They do not launch the standalone app.

---

## Optional Mixxx profile • Two Decks 0.1

Experimental controller profile for [Mixxx 2.6.1](https://mixxx.org/download/). One mapping for Windows 11 x64 and macOS, including Apple silicon. Mixxx supplies playback, track analysis, waveforms and the library. This package contains no music, audio driver, Torq binary or Mixxx executable.

## First launch

1. Install Mixxx from the link above. Open once, then quit. Extract the entire ZIP.
2. With output levels low, connect USB and the Xponent power supply. Select bank A. Let calibration finish with the wheels untouched.
3. Run Windows.cmd or Mac.command. Each copies two files into the default user mapping folder and tries to open Mixxx. No admin rights required. If scripts are blocked, or you use a custom path, use the manual route below.
4. In Preferences → Controllers select the Xponent MIDI device, choose **Xponent | Two Decks 0.1**, enable it and apply. Use only one mapping for the control port. Avoid selecting an external DIN MIDI port.
5. In Preferences → Sound Hardware assign Main and Headphones separately. Apply and run the isolation test below. Reopen Mixxx with the unit connected to check persistence.

**Manual route** — In Preferences → Controllers click Open User Mapping Folder. Copy both files inside Mapping there, keeping their names. Reopen preferences and follow step 4. Preserve any differing files already present. To revert, select the previous mapping and restore your previous audio choices.

## Audio

- Windows — Start with the built-in USB driver. If offered, choose WDM-KS, Analog Connector 2 (Xponent Audio) for Main and Connector 1 for Headphones. The legacy Xponent ASIO driver can block light feedback. If these names differ, verify each endpoint at low volume. No installer here changes drivers.
- Mac — Select Core Audio. Check Audio MIDI Setup → Audio Devices for Xponent output channels. If four are available, try 1–2 and 3–4 as separate pairs, then verify which feeds which jack. If only one stereo pair appears, independent stereo cueing through the unit is unconfirmed. Use a separate interface with four output channels if needed.
- Start at a supported sample rate and 256 frames if available. Raise the buffer if audio breaks up. Reduce only after a stable test.

## Bench check before using speakers

Use your own local tracks. Keep speakers disconnected until cue isolation is proven. Start with low headphone level. Align physical faders with screen positions first. Volume, gain, EQ, pitch and crossfader use software pickup. Check the physical response before connecting speakers.

1. Load a track on the left. Press Play in software. Verify the left Play LED follows both play and pause. Press hardware Play once and verify one change on the correct deck. Repeat on the right.
2. Start the left deck with its channel fader down. Put headphone mix fully on cue, enable only the left headphone button and verify audio at the headphone jack. Disable cue and verify silence.
3. Stop playback. Connect main monitors at minimum gain. Repeat the cue test at low gain. Main must remain silent. Raise the channel fader with crossfader centered and verify main audio. If reversed, stop and swap output assignments.
4. Test jog direction, release after touch, pitch center and endpoints. Scratch resolution is an estimate of 128 ticks/revolution. Report drift or inverted motion separately.
5. Quit and reopen with hardware connected. Check mapping, routing and lights again. Reconnection mid-set is untested.

## Bank A controls

| Hardware | Normal | Shift held on same side |
|---|---|---|
| Wheel | Nudge or touch-scratch with scratch mode on | Browse tracks |
| Large minus beside X | Unassigned | Load selected track if deck is stopped |
| Sync | Sync once | Toggle continuous sync |
| Numbered hotcues | Set or trigger 1–5 | Same, no delete |
| Jump arrows | 4 beats | 1 beat |
| Loop In / Out | Set boundaries | Halve / double |
| Loop numbers | 4, 8, 16, 32 beats | ⅛, ½, 1, 2 beats |
| Loop center | Exit or re-enter | Same |

Also mapped are play, cue, headphone select and blend, channel levels, crossfader, gain, three-band EQ and kills, reverse, keylock, search and temporary tempo nudges. Loop LEDs indicate normal sizes. Bank B, effects, touchpad, meters, progress strips and Torq-specific visuals are outside this build.

## Evidence and limits

The [historical Mixco implementation](https://github.com/arximboldi/mixco/blob/master/script/maudio_xponent.mixco.litcoffee) supplies hardware message addresses and the LED mode protocol. This implementation uses Mixxx directly. See [Xponent notes](https://manual.mixxx.org/2.6/en/hardware/controllers/m_audio_xponent), [mapping setup](https://manual.mixxx.org/2.6/en/chapters/controlling_mixxx) and [mapping format](https://github.com/mixxxdj/mixxx/wiki/MIDI-Controller-Mapping-File-Format).

Run node Tests/check.js from this directory. Python 3.9+ Tests/build.py regenerates the XML. Simulations check event dispatch against mock APIs only. Native installer checks are separate. A real Mixxx mapping session and physical Xponent still require validation. For a useful test report record OS and CPU, Mixxx version, MIDI port names, output pairs, LED behavior, pitch direction and the first failing step.

## Continuous integration

[GitHub Actions](https://github.com/mazze93/xponent/actions) runs the MIDI simulation, native installer tests and XML regeneration on Windows Server 2025 x64 and macOS 15. Run `node --test Tests/native.test.js` locally with Node 22 or newer. These tests use isolated profiles and suppress launching the application. Windows CI separately installs the official x64 Mixxx MSI after checking its vendor checksum and runs the executable with --version. A passing run cannot establish MIDI port access, mapping acceptance by Mixxx, physical feedback, audio separation or Windows 11 behavior. Record those observations using the bench check above.

## Release engineering

The canonical SemVer is in desktop/package.json. Use MAJOR.MINOR.PATCH with an optional alpha.N, beta.N or rc.N suffix. A new version on main triggers the portable workflow to publish four ZIPs with SHA-256 checksums after the USB, mapping and desktop tests pass. Prerelease versions are marked in GitHub. Existing published versions are never overwritten. Review RELEASE.md and the download links in docs/ for every bump. Keep the hardware status accurate.

[Downloads](https://github.com/mazze93/xponent/releases) · [Controller guide](https://mazze93.github.io/xponent/guide.html) · [Build log](https://mazze93.github.io/xponent/log.html)
