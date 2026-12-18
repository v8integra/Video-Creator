# Voice references

Put one voice per name here:

```
refs\
  alex.wav   <- 10-30 seconds of one person speaking
  alex.txt   <- the exact words spoken in alex.wav
```

Then use it with `-Voice alex`.

## Recording a good reference

- **10-30 seconds** of natural speech, in the style you want the narration to have.
  Read a paragraph the way you would read a script.
- **One speaker, clean audio**: no music, no background noise, no reverb, no clipping.
  A quiet room and a decent USB or headset mic is enough.
- **WAV file** (mono or stereo, any sample rate; 24 kHz or higher is best).
- Trim long silences at the start and end.

## The transcript (`.txt`)

Type exactly what is said in the recording, word for word, as plain text on one line.
With a transcript, Qwen3-TTS copies both your timbre and your delivery.
Without one, it copies only the timbre and the result sounds flatter.

## Consent

Only clone voices you own or have explicit permission to use. Don't use this tool to impersonate anyone.

If you put this folder under version control, keep your recordings out of it (ignore `refs/*.wav` and
`refs/*.txt`), and never share someone's voice recording without their permission.
