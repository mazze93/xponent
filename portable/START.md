# Xponent 0.2 • Torq revival lab

Desktop test archives include a pinned Electron runtime. Extract the full archive on a local disk or compatible USB drive. Open Xponent.exe or Xponent.app. Leave security protections enabled. Windows builds lack publisher signing and Mac builds are ad hoc signed only. If blocked, use the browser edition. Desktop runtime settings may remain in your user profile.

Extract the folder onto a USB drive. Open Xponent.html in desktop Chrome or Edge. No server, extensions, installers or network needed. Leave browser security enabled. If MIDI access is blocked, record the browser and error. The USB build uses the host browser. Docker is only for assembling the files.

## First session
1. Keep speakers disconnected. Connect power and USB, select bank A and wait for calibration without touching wheels. Select your audio device in system settings before opening.
2. Connect MIDI, grant access and choose the Xponent control input. Leave audio muted for the first pass. Move faders through the onscreen positions to pick them up.
3. Add local tracks, load A and B, press Play. Raise Main slowly only after verifying the output. Click the overview to seek. SET stores a cue, CUE returns stopped. Number buttons store or recall, Shift-click clears. Tap each original tempo or enter BPM for tempo matching and beat-length loops. Press a loop again to exit.
4. Only try four-channel mode with speakers unplugged. Verify physical jack assignments at low gain. With Main at zero, Phones just above zero, deck level down and Phones enabled on one playing deck, confirm cue reaches headphones only. Check both pairs independently with an external meter before connecting speakers. Swap pairs mutes both. If uncertain, stop. A device change requires reopening. Do not use live.

## Effects • Bank A
Each deck has three serial insert slots feeding EQ, level metering and the cue split. Choose Dual-Filter, Delay, Reverb, Distortion, Flanger or Phaser. Set the parameter and wet mix, then click OFF to engage. Changing algorithms resets that slot to bypass and discards tails. Bypass all affects only its own deck. The processors are new implementations. Delay is free-running. VST, send mode and other original algorithms remain open.

Provisional FX assignments on MIDI channels 1 and 2 use CC 12–14 for slot amounts, CC 15 for first-slot wet mix, notes 12–14 for toggles and note 15 for bypass all. Move through the current slider value for pickup. Verify these against captured hardware before gifting. No messages are sent to the device.

Reference: [Torq 1.5, chapter 13](https://www.manualslib.com/manual/97018/M-Audio-Torq-1-5.html?page=68).

## Controller bench • Claude Code
Work locally, read-only on the host. No driver installs, device writes, system setting changes, SysEx or uploads. Record OS, CPU, browser, visible port names and output channels separately. Use the actual controller, no synthetic events. With no tracks loaded, check Capture only. Save any existing trace, clear it, then operate left followed by right in this order. Play twice, Cue hold/release, Phones twice, each quickcue once, volume bottom/top/bottom, pitch bottom/center/top/center, jog one clockwise turn then one counterclockwise, touch/release. Finish with crossfader left/right/center. Save the trace, verify the download, then clear it before switching ports. Port changes are blocked while a trace is present. Note order deviations and timestamps. The JSON contains up to 20,000 incoming three-byte note, CC and pitch messages only. Check for omitted releases, wrong deck, jog counts, pitch direction and center. Report unknowns. Keep captures local until reviewed. No real device is required for the software smoke test.

## Scope and evidence
Experimental independent reconstruction informed by Torq 1.5 manual ch. 1 and the historical Mixco Xponent mapping by Juan Pedro Bolívar Puente (https://github.com/arximboldi/mixco/blob/master/script/maudio_xponent.mixco.litcoffee). No original binaries, artwork or music included. Browser reads only chosen tracks, decodes in memory. Session settings and tracks reset on close. Browser history and downloads may remain on host.

Partial bank A. Jog seeks, no vinyl emulation yet. No LED transmission, automatic beat grids, key lock, sampler, database persistence, Bank B or Torq session import yet. Independent cue depends on one four-channel endpoint. No split-device support. Physical routing, latency, controller response and desktop OS compatibility unverified. The HTML edition requires a host browser. Desktop packages include Electron. Publisher signing and comparison against original Torq remain release work.

Build from repository root with Docker BuildKit
    docker build --output type=local,dest=usb portable
The scratch stage exports only the two runtime files. No container daemon is used on the recipient machine.

## License
GPL-3.0-or-later. See LICENSE and NOTICE.md in the ZIP or the desktop package's Xponent-source-notices folder. Corresponding project source is available from the same GitHub release.
