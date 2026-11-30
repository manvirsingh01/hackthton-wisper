# hackthton-wisper

### Voice trip assistant

Use **Talk to Wisper** or **Ctrl + Alt + W** for each turn, or select **Start hands-free chat** to listen again after each spoken reply. Say “stop listening” to end hands-free mode. The dashboard sidebar keeps the latest 60 messages per trip in the signed-in browser tab. Gemini receives the latest 12 messages and authorized trip facts for follow-up questions. Signing out clears the transcript.

Set `GEMINI_API_KEY` for conversation and `SARVAM_API_KEY` for Sarvam transcription and playback in Compose. With only Gemini configured, speech uses the Gemini integration. Rebuild the web service after changing configuration.

Tourists can describe a problem and confirm sharing their message with the guide and agency. “Confirm with location” also requests device coordinates. Guides can ask for a dated itinerary for a new batch, edit its stops, and approve the proposal. The owning agency can create a separate trip from that proposal.
