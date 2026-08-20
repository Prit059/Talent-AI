# Requirements Document

## Introduction

The Dynamic Results Dashboard enhancement improves the interview results display by implementing truly dynamic scoring based on real-time behavioral metrics, adding audio playback capabilities, and enhancing the conversation transcript display. Currently, the dashboard shows static or placeholder scores that don't accurately reflect the collected interview data. This feature will ensure all metrics are calculated dynamically from the session data stored in MongoDB and provide a complete multimedia review experience with audio playback synchronized with transcripts.

## Glossary

- **Results_Dashboard**: The React component that displays interview performance metrics and analysis after an interview session ends
- **Session_Data**: The MongoDB document containing all metrics, transcript, and evaluation data for a completed interview session
- **Behavioral_Metrics**: Real-time measurements collected during the interview including eye contact, head movement, blink rate, and face presence
- **Score_Calculator**: The backend function that computes performance scores from raw behavioral metrics
- **Audio_Recording**: The WebM audio blob captured during the interview session containing the full conversation
- **Audio_Player**: The UI component that provides playback controls for the interview audio recording
- **Transcript**: The array of conversation messages exchanged between the AI interviewer and the candidate
- **Vapi_Analysis**: The AI-generated summary and structured feedback from the Vapi interview assistant
- **Backend_API**: The Express.js server that handles session management and score calculation
- **MediaRecorder**: The browser API used to capture audio during the interview session

## Requirements

### Requirement 1: Dynamic Score Calculation

**User Story:** As a candidate, I want to see accurate performance scores that reflect my actual interview behavior, so that I can understand my strengths and areas for improvement.

#### Acceptance Criteria

1. WHEN the interview session ends, THE Score_Calculator SHALL compute the overall score from weighted behavioral metrics
2. THE Score_Calculator SHALL calculate eye contact score as (eyeContactTicks / totalTicks) * 100
3. THE Score_Calculator SHALL calculate head stability score as max(0, 100 - (headMovementCount * 3))
4. THE Score_Calculator SHALL calculate focus score from blink rate and distraction metrics
5. THE Score_Calculator SHALL calculate average confidence as (sumConfidence / tickCount)
6. THE Score_Calculator SHALL calculate average engagement as (sumEngagement / tickCount)
7. THE Score_Calculator SHALL compute overall score as (behavioral_score * 0.6) + (confidence * 0.2) + (engagement * 0.2)
8. WHEN totalTicks is zero, THE Score_Calculator SHALL return zero for all percentage-based scores
9. THE Results_Dashboard SHALL display all calculated scores without hardcoded values
10. FOR ALL valid Session_Data, calculating scores twice SHALL produce identical results (idempotence property)

### Requirement 2: Real-Time Metrics Integration

**User Story:** As a candidate, I want my dashboard scores to reflect the behavioral data collected during my interview, so that the feedback is personalized and accurate.

#### Acceptance Criteria

1. WHEN the Backend_API receives session update requests, THE Backend_API SHALL increment behavioral metric counters in Session_Data
2. THE Backend_API SHALL store eyeContactTicks, totalTicks, headMovementCount, faceLostCount, handMovementCount, and blinkCount
3. THE Backend_API SHALL accumulate sumConfidence and sumEngagement values with each update
4. THE Backend_API SHALL increment tickCount for each metrics update containing confidence data
5. WHEN the session ends, THE Backend_API SHALL persist all accumulated metrics to MongoDB
6. THE Results_Dashboard SHALL fetch the complete Session_Data from the backend
7. THE Results_Dashboard SHALL display scores calculated from the fetched Session_Data
8. WHEN Session_Data contains zero metrics, THE Results_Dashboard SHALL display a warning message about insufficient data

### Requirement 3: Audio Recording Capture

**User Story:** As a candidate, I want my interview conversation to be recorded, so that I can review my responses and communication style.

#### Acceptance Criteria

1. WHEN the interview call starts, THE InterviewSession SHALL initialize MediaRecorder with audio stream
2. THE MediaRecorder SHALL use 'audio/webm' mime type for recording
3. THE MediaRecorder SHALL collect audio data chunks every 1000 milliseconds
4. WHEN audio data is available, THE MediaRecorder SHALL append chunks to the audio buffer
5. WHEN the interview ends, THE MediaRecorder SHALL stop recording and create an audio Blob
6. THE InterviewSession SHALL pass the audio Blob to the Results_Dashboard component
7. IF MediaRecorder initialization fails, THE InterviewSession SHALL log the error and continue without audio recording

### Requirement 4: Audio Storage and Retrieval

**User Story:** As a candidate, I want my interview audio to be stored securely, so that I can access it later from the results dashboard.

#### Acceptance Criteria

1. WHEN the session ends, THE Backend_API SHALL accept audio file data in the session end request
2. THE Backend_API SHALL store audio files in a designated storage directory with unique filenames
3. THE Backend_API SHALL save the audio file path reference in the Session_Data document
4. THE Backend_API SHALL provide an endpoint to retrieve audio files by session ID
5. WHEN the Results_Dashboard loads, THE Results_Dashboard SHALL fetch the audio file URL from the backend
6. THE Results_Dashboard SHALL create an object URL from the audio Blob for playback
7. WHEN the component unmounts, THE Results_Dashboard SHALL revoke the object URL to prevent memory leaks

### Requirement 5: Audio Player Interface

**User Story:** As a candidate, I want to play, pause, and navigate through my interview audio, so that I can review specific parts of the conversation.

#### Acceptance Criteria

1. THE Audio_Player SHALL display a play/pause button that toggles audio playback
2. WHEN the play button is clicked, THE Audio_Player SHALL start audio playback and update the button to show pause icon
3. WHEN the pause button is clicked, THE Audio_Player SHALL pause audio playback and update the button to show play icon
4. THE Audio_Player SHALL display a progress bar showing current playback position
5. WHEN the user clicks on the progress bar, THE Audio_Player SHALL seek to the clicked position
6. THE Audio_Player SHALL display current time and total duration in MM:SS format
7. THE Audio_Player SHALL update the current time display every 500 milliseconds during playback
8. WHEN audio playback ends, THE Audio_Player SHALL reset to paused state
9. THE Audio_Player SHALL provide a download button to save the audio file locally
10. WHEN the download button is clicked, THE Audio_Player SHALL trigger a browser download with filename format "interview-audio-{timestamp}.webm"

### Requirement 6: Transcript Display Enhancement

**User Story:** As a candidate, I want to see a clear, formatted transcript of my interview conversation, so that I can review what was discussed.

#### Acceptance Criteria

1. THE Results_Dashboard SHALL display all transcript messages in chronological order
2. THE Results_Dashboard SHALL distinguish AI interviewer messages from candidate messages using different styling
3. THE Results_Dashboard SHALL display timestamps for each transcript message
4. THE Results_Dashboard SHALL format timestamps as "HH:MM:SS" or relative time
5. THE Results_Dashboard SHALL make the transcript scrollable when content exceeds viewport height
6. THE Results_Dashboard SHALL merge consecutive messages from the same speaker into a single message block
7. WHEN the transcript is empty, THE Results_Dashboard SHALL display a message indicating no conversation data
8. THE Results_Dashboard SHALL auto-scroll to the latest message when new messages are added

### Requirement 7: Audio-Transcript Synchronization

**User Story:** As a candidate, I want the transcript to highlight the current message being spoken in the audio, so that I can follow along easily.

#### Acceptance Criteria

1. WHEN audio is playing, THE Results_Dashboard SHALL highlight the transcript message corresponding to the current playback time
2. THE Results_Dashboard SHALL calculate message timing based on timestamp differences in the transcript array
3. THE Results_Dashboard SHALL scroll the transcript view to keep the highlighted message visible
4. WHEN the user seeks in the audio, THE Results_Dashboard SHALL update the highlighted transcript message accordingly
5. WHEN audio playback is paused or stopped, THE Results_Dashboard SHALL maintain the last highlighted message

### Requirement 8: Score Weighting Configuration

**User Story:** As a system administrator, I want to configure the weights used in overall score calculation, so that I can adjust the importance of different metrics.

#### Acceptance Criteria

1. THE Score_Calculator SHALL use configurable weight values for each metric category
2. THE Score_Calculator SHALL apply behavioral weight of 0.6 to the behavioral overall score
3. THE Score_Calculator SHALL apply confidence weight of 0.2 to the average confidence score
4. THE Score_Calculator SHALL apply engagement weight of 0.2 to the average engagement score
5. THE Score_Calculator SHALL ensure all weights sum to 1.0
6. WHERE weight configuration is provided, THE Score_Calculator SHALL validate that weights are non-negative numbers
7. WHERE weight configuration is invalid, THE Score_Calculator SHALL use default weight values

### Requirement 9: Data Validation and Error Handling

**User Story:** As a developer, I want the system to handle missing or invalid session data gracefully, so that the dashboard doesn't crash when data is incomplete.

#### Acceptance Criteria

1. WHEN Session_Data is null or undefined, THE Results_Dashboard SHALL display a loading state
2. WHEN score values are missing, THE Results_Dashboard SHALL default to zero
3. WHEN score values exceed 100, THE Results_Dashboard SHALL clamp them to 100
4. WHEN score values are negative, THE Results_Dashboard SHALL clamp them to 0
5. IF audio Blob is null, THE Results_Dashboard SHALL hide the Audio_Player component
6. IF transcript array is empty, THE Results_Dashboard SHALL display an empty state message
7. WHEN the backend API request fails, THE Results_Dashboard SHALL display an error message
8. THE Results_Dashboard SHALL validate that all numeric scores are finite numbers before rendering

### Requirement 10: Performance Optimization

**User Story:** As a candidate, I want the results dashboard to load quickly, so that I can review my performance without delays.

#### Acceptance Criteria

1. THE Results_Dashboard SHALL fetch session data only once when the component mounts
2. THE Results_Dashboard SHALL memoize score calculations to prevent unnecessary recomputation
3. THE Audio_Player SHALL use React refs for audio element to avoid re-renders
4. THE Results_Dashboard SHALL lazy-load audio data only when the Audio_Player is expanded
5. THE Results_Dashboard SHALL debounce audio progress updates to reduce render frequency
6. WHEN rendering large transcripts, THE Results_Dashboard SHALL virtualize the transcript list for performance
7. THE Results_Dashboard SHALL load in under 2 seconds for sessions with up to 100 transcript messages
