# Xponent hardware bench

The product is a modern Torq revival with the original Xponent. Work on the standalone app in portable/Xponent.html. desktop/ wraps that exact file. Mapping/ is a separate Mixxx reference and sends device commands when enabled. Leave it closed during capture.

1. Check git status and HEAD. Work on a hardware branch from current main. Preserve local changes. Read portable/START.md for the physical sequence.
2. On macOS, inventory OS version and architecture with sw_vers and uname -m. Inspect the Xponent entries in system_profiler SPAudioDataType SPUSBDataType locally. Omit serials, unrelated devices and user paths from reports. Record MIDI port labels as displayed by the app. No driver installs, device writes, SysEx or system changes during initial capture.
3. Open portable/Xponent.html in Chrome or Edge. Keep speakers disconnected. Check Capture only, click Connect MIDI and select the controller input. Ask Mazze to move the actual controls one at a time in the documented order. Record the order, including any deviations. Save the trace before clearing or reloading. The input filter retains three-byte note, CC and pitch messages only. Silence in this trace cannot rule out other message types.
4. Keep raw traces in ignored bench-local/. Run python3 Tests/trace.py with the trace path. Separate observations from guesses. Verify note releases, jog direction and ticks, pitch center, FX assignments and channel isolation. Never label simulated events as hardware evidence.
5. Turn reviewed, anonymized observations into minimal regression fixtures. Run the tests described in README.md. Report failures and remaining unknowns. Keep cue routing and physical output tests separate from input capture.
