OUR 2026 SOUNDTRACK (YOUTUBE MUSIC)
===================================

Audio is now powered by the official YouTube IFrame Player API (`react-youtube`)!
You no longer need local MP3 files in this folder.

To change your 4 songs, open:
  src/data/storyData.ts  ->  STORY_DATA.songs

Paste any YouTube or YouTube Music link into `ytUrl`:
  - https://music.youtube.com/watch?v=...
  - https://www.youtube.com/watch?v=...
  - https://youtu.be/...
  - Or a raw 11-character video ID

Optional: set `startTime` (in seconds) to jump straight to the chorus!
Cover art is pulled automatically from YouTube (`hqdefault.jpg` with `mqdefault.jpg` fallback).
