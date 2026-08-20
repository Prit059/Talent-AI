# Design Document: Dynamic Results Dashboard

## Overview

The Dynamic Results Dashboard enhancement transforms the interview results display from a static presentation into a truly dynamic, data-driven multimedia review experience. This design addresses three critical areas:

1. **Dynamic Score Calculation**: All performance scores are computed in real-time from behavioral metrics collected during the interview session, eliminating hardcoded values and ensuring accuracy
2. **Audio Recording & Playback**: Complete audio capture of the interview conversation with an integrated player featuring play/pause, seek, progress tracking, and download capabilities
3. **Enhanced Transcript Display**: Improved conversation transcript with speaker distinction, proper formatting, and potential audio-transcript synchronization

The system follows a clear data flow: behavioral metrics are collected during the interview → stored in MongoDB → retrieved and processed by the backend → displayed dynamically in the results dashboard. Audio is captured via MediaRecorder API during the session and passed as a Blob to the results component for playback.

### Key Design Principles

- **No Hardcoded Values**: All scores are calculated from actual session data
- **Graceful Degradation**: System handles missing or incomplete data without crashing
- **Performance First**: Memoization, lazy loading, and efficient rendering strategies
- **User Experience**: Seamless audio playback with intuitive controls
- **Data Integrity**: Validation at every layer to ensure score accuracy

## Architecture

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Interview Session                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐         │
│  │  MediaPipe   │    │     Vapi     │    │ MediaRecorder│         │
│  │  Detection   │    │   AI Voice   │    │ Audio Capture│         │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘         │
│         │                   │                    │                  │
│         └───────────────────┴────────────────────┘                  │
│                             │                                        │
└─────────────────────────────┼────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │  Metrics Collection │
                    │  (Every 1 second)   │
                    └──────────┬──────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │   Backend API       │
                    │  /api/session/*     │
                    └──────────┬──────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │   MongoDB Session   │
                    │   Document Storage  │
                    └──────────┬──────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │  Score Calculator   │
                    │  (Backend Function) │
                    └──────────┬──────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │  Results Dashboard  │
                    │  + Audio Player     │
                    └─────────────────────┘
```

### Component Architecture

```
ResultsDashboard (Main Container)
├── ScoreDisplay (Overall Score Ring)
├── AudioPlayer (Audio Playback Component)
│   ├── PlayPauseButton
│   ├── ProgressBar (Seekable)
│   ├── TimeDisplay (Current / Duration)
│   └── DownloadButton
├── MetricsGrid (5 StatCards)
│   ├── EyeContactCard
│   ├── HeadStabilityCard
│   ├── FocusCard
│   ├── ConfidenceCard
│   └── EngagementCard
├── ChartsSection
│   ├── BarChart (Score Breakdown)
│   └── RadarChart (Multi-dimensional View)
├── FeedbackSection
│   ├── StrengthsList (From Vapi Analysis)
│   ├── ImprovementsList (From Vapi Analysis)
│   └── SuggestionsList (From Backend Calculator)
└── TranscriptDisplay
    └── MessageList (AI + Candidate Messages)
```

### Data Flow Sequence

#### 1. Interview Session Data Collection

```
User starts interview
    ↓
MediaPipe detects behavioral metrics (every 1s)
    ↓
POST /api/session/update
    {
      sessionId: "session_123",
      metrics: {
        eyeContactTicks: 1,
        totalTicks: 1,
        headMovementCount: 0,
        faceLostCount: 0,
        handMovementCount: 0,
        blinkCount: 0,
        confidence: 75,
        engagement: 80
      }
    }
    ↓
Backend increments counters in MongoDB
```

#### 2. Audio Recording Flow

```
Interview starts
    ↓
MediaRecorder.start() with audio stream
    ↓
Collect audio chunks every 1000ms
    ↓
Interview ends
    ↓
MediaRecorder.stop()
    ↓
Create Blob from audio chunks
    ↓
Pass audioBlob to ResultsDashboard
    ↓
Create object URL for playback
    ↓
Cleanup URL on unmount
```

#### 3. Session End & Score Calculation

```
User ends interview
    ↓
POST /api/session/end
    {
      sessionId: "session_123",
      transcript: [...],
      vapiAnalysis: {...}
    }
    ↓
Backend calls calculateScores(metrics)
    ↓
Compute all scores dynamically:
    - eyeContactScore = (eyeContactTicks / totalTicks) * 100
    - headStabilityScore = max(0, 100 - (headMovementCount * 3))
    - focusScore = f(blinkRate, distractionMetrics)
    - avgConfidence = sumConfidence / tickCount
    - avgEngagement = sumEngagement / tickCount
    - overallScore = weighted average
    ↓
Save evaluation to MongoDB
    ↓
Return evaluation + transcript to frontend
    ↓
ResultsDashboard displays dynamic scores
```

## Components and Interfaces

### Backend API Endpoints

#### POST /api/session/start
**Purpose**: Initialize a new interview session

**Request**: Empty body

**Response**:
```json
{
  "sessionId": "session_1234567890"
}
```

**Side Effects**:
- Creates new Session document in MongoDB
- Spawns open_pose.py process for pose detection
- Sets isActive = true

#### POST /api/session/update
**Purpose**: Incrementally update session metrics during interview

**Request**:
```json
{
  "sessionId": "session_1234567890",
  "metrics": {
    "eyeContactTicks": 1,
    "totalTicks": 1,
    "headMovementCount": 0,
    "faceLostCount": 0,
    "handMovementCount": 0,
    "blinkCount": 0,
    "confidence": 75,
    "engagement": 80
  }
}
```

**Response**:
```json
{
  "success": true
}
```

**Behavior**:
- Increments counter metrics (eyeContactTicks, totalTicks, etc.)
- Accumulates sumConfidence and sumEngagement
- Increments tickCount when confidence data is present

#### POST /api/session/end
**Purpose**: Finalize session, calculate scores, and return evaluation

**Request**:
```json
{
  "sessionId": "session_1234567890",
  "transcript": [
    {
      "role": "AI",
      "text": "Hello, let's begin the interview.",
      "timestamp": "2024-01-15T10:30:00Z"
    },
    {
      "role": "You",
      "text": "Thank you, I'm ready.",
      "timestamp": "2024-01-15T10:30:05Z"
    }
  ],
  "vapiAnalysis": {
    "summary": "Candidate showed strong communication skills...",
    "structuredData": {
      "keyPoints": ["Clear articulation", "Good examples"],
      "strengths": ["Confident delivery", "Relevant experience"],
      "improvements": ["Could provide more specific metrics"]
    }
  }
}
```

**Response**:
```json
{
  "sessionId": "session_1234567890",
  "metrics": {
    "eyeContactTicks": 180,
    "totalTicks": 200,
    "headMovementCount": 5,
    "faceLostCount": 2,
    "handMovementCount": 10,
    "blinkCount": 45,
    "sumConfidence": 15000,
    "sumEngagement": 16000,
    "tickCount": 200
  },
  "evaluation": {
    "overallScore": 82,
    "eyeContactScore": 90,
    "headStabilityScore": 85,
    "focusScore": 78,
    "avgConfidence": 75,
    "avgEngagement": 80,
    "blinkCount": 45,
    "suggestions": [
      "Great work! You maintained a high level of professionalism."
    ],
    "vapiAnalysis": { ... }
  },
  "transcript": [ ... ]
}
```

**Side Effects**:
- Sets isActive = false
- Stores transcript in MongoDB
- Calculates and stores evaluation
- Kills open_pose.py process

#### GET /api/sessions
**Purpose**: Retrieve all session history (for future session list feature)

**Response**:
```json
[
  {
    "sessionId": "session_1234567890",
    "startTime": "2024-01-15T10:30:00Z",
    "endTime": "2024-01-15T10:45:00Z",
    "evaluation": { ... }
  }
]
```

### Frontend Components

#### ResultsDashboard Component

**Props**:
```typescript
interface ResultsDashboardProps {
  results: {
    overallScore: number;
    eyeContactScore: number;
    headStabilityScore: number;
    focusScore: number;
    avgConfidence: number;
    avgEngagement: number;
    blinkCount: number;
    suggestions: string[];
    vapiAnalysis: {
      summary: string | null;
      structuredData: {
        keyPoints: string[];
        strengths: string[];
        improvements: string[];
      };
    };
    transcript: Array<{
      role: 'AI' | 'You';
      text: string;
      timestamp?: Date;
    }>;
    audioBlob?: Blob;
  };
  onReset: () => void;
}
```

**State Management**:
```typescript
// Audio player state
const [isPlaying, setIsPlaying] = useState(false);
const [currentTime, setCurrentTime] = useState(0);
const [duration, setDuration] = useState(0);
const [audioUrl, setAudioUrl] = useState<string | null>(null);

// Refs
const audioRef = useRef<HTMLAudioElement>(null);
```

**Key Methods**:
- `togglePlayPause()`: Controls audio playback
- `handleSeek(e)`: Seeks to clicked position in progress bar
- `downloadAudio()`: Triggers browser download of audio file
- `handleExport()`: Generates PDF report
- `handleShare()`: Shares results via Web Share API or clipboard

#### AudioPlayer Component (Embedded in ResultsDashboard)

**Features**:
- Play/Pause button with icon toggle
- Seekable progress bar (click to jump)
- Current time / Total duration display (MM:SS format)
- Download button for audio file
- Auto-reset on playback end

**Implementation Details**:
```typescript
// Create object URL from Blob
useEffect(() => {
  if (results.audioBlob) {
    const url = URL.createObjectURL(results.audioBlob);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url); // Cleanup
  }
}, [results.audioBlob]);

// Audio event listeners
useEffect(() => {
  const audio = audioRef.current;
  if (!audio) return;

  const updateTime = () => setCurrentTime(audio.currentTime);
  const updateDuration = () => setDuration(audio.duration);
  const handleEnded = () => setIsPlaying(false);

  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('loadedmetadata', updateDuration);
  audio.addEventListener('ended', handleEnded);

  return () => {
    audio.removeEventListener('timeupdate', updateTime);
    audio.removeEventListener('loadedmetadata', updateDuration);
    audio.removeEventListener('ended', handleEnded);
  };
}, [audioUrl]);
```

#### InterviewSession Component (Audio Recording)

**Audio Recording Implementation**:
```typescript
const mediaRecorderRef = useRef<MediaRecorder | null>(null);
const audioChunksRef = useRef<Blob[]>([]);
const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

// Start recording when interview begins
const startCall = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
    mediaRecorderRef.current = mediaRecorder;
    audioChunksRef.current = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      setAudioBlob(audioBlob);
      stream.getTracks().forEach(track => track.stop());
    };

    mediaRecorder.start(1000); // Collect data every second
  } catch (err) {
    console.error('[Audio] Failed to start recording:', err);
  }
};

// Stop recording when interview ends
const handleEnd = async () => {
  if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
    mediaRecorderRef.current.stop();
  }
  
  // Wait for blob to be ready
  await new Promise(r => setTimeout(r, 500));
  
  // Pass audioBlob to results
  onEnd({ 
    ...evaluation, 
    audioBlob: audioBlob 
  });
};
```

## Data Models

### MongoDB Session Document

```javascript
{
  _id: ObjectId("..."),
  sessionId: "session_1234567890",
  startTime: ISODate("2024-01-15T10:30:00Z"),
  endTime: ISODate("2024-01-15T10:45:00Z"),
  isActive: false,
  
  metrics: {
    eyeContactTicks: 180,      // Number of ticks with eye contact
    totalTicks: 200,            // Total number of measurement ticks
    headMovementCount: 5,       // Count of head movements detected
    faceLostCount: 2,           // Count of times face was not detected
    handMovementCount: 10,      // Count of hand movements
    handNearFaceCount: 0,       // Count of hand near face detections
    blinkCount: 45,             // Total blinks detected
    sumConfidence: 15000,       // Sum of all confidence scores
    sumEngagement: 16000,       // Sum of all engagement scores
    tickCount: 200              // Number of ticks with confidence data
  },
  
  transcript: [
    {
      role: "AI",
      text: "Hello, let's begin the interview.",
      timestamp: ISODate("2024-01-15T10:30:00Z")
    },
    {
      role: "You",
      text: "Thank you, I'm ready.",
      timestamp: ISODate("2024-01-15T10:30:05Z")
    }
  ],
  
  evaluation: {
    overallScore: 82,
    eyeContactScore: 90,
    headStabilityScore: 85,
    focusScore: 78,
    avgConfidence: 75,
    avgEngagement: 80,
    blinkCount: 45,
    suggestions: [
      "Great work! You maintained a high level of professionalism."
    ],
    vapiAnalysis: {
      summary: "Candidate showed strong communication skills...",
      structuredData: {
        keyPoints: ["Clear articulation", "Good examples"],
        strengths: ["Confident delivery", "Relevant experience"],
        improvements: ["Could provide more specific metrics"]
      }
    }
  },
  
  violation: null,
  
  createdAt: ISODate("2024-01-15T10:30:00Z"),
  updatedAt: ISODate("2024-01-15T10:45:00Z")
}
```

### Frontend Results Data Model

```typescript
interface SessionResults {
  // Calculated scores (0-100)
  overallScore: number;
  eyeContactScore: number;
  headStabilityScore: number;
  focusScore: number;
  avgConfidence: number;
  avgEngagement: number;
  
  // Raw metrics
  blinkCount: number;
  
  // Feedback
  suggestions: string[];
  
  // AI Analysis
  vapiAnalysis: {
    summary: string | null;
    structuredData: {
      keyPoints: string[];
      strengths: string[];
      improvements: string[];
    };
  };
  
  // Conversation
  transcript: TranscriptMessage[];
  
  // Audio
  audioBlob?: Blob;
}

interface TranscriptMessage {
  role: 'AI' | 'You';
  text: string;
  timestamp?: Date;
  final?: boolean;
}
```

### Audio Metadata Model

```typescript
interface AudioMetadata {
  blob: Blob;
  mimeType: 'audio/webm';
  duration: number;  // seconds
  size: number;      // bytes
  objectUrl: string; // Created via URL.createObjectURL()
}
```

## Vapi Audio Retrieval API Design

### Overview

After an interview call ends, Vapi provides audio artifacts that can be retrieved via their API. The system must fetch this audio file from Vapi and store it on the backend for serving to the frontend. MediaRecorder serves as a fallback if Vapi audio is unavailable.

### Vapi Audio Artifacts API

**Endpoint**: `GET https://api.vapi.ai/call/{callId}`

**Headers**:
```
Authorization: Bearer {VAPI_API_KEY}
```

**Response**:
```json
{
  "id": "call_abc123",
  "status": "ended",
  "artifact": {
    "recordingUrl": "https://storage.vapi.ai/recordings/call_abc123.mp3",
    "transcript": [...],
    "analysis": {...}
  },
  "endedAt": "2024-01-15T10:45:00Z"
}
```

### Backend Audio Storage Design

#### Directory Structure
```
backend/
├── uploads/
│   └── audio/
│       ├── session_1234567890.mp3
│       ├── session_1234567891.webm
│       └── ...
```

#### New Backend Endpoint: POST /api/session/fetch-audio

**Purpose**: Fetch audio from Vapi after call ends and store it locally

**Request**:
```json
{
  "sessionId": "session_1234567890",
  "callId": "call_abc123"
}
```

**Implementation**:
```javascript
app.post('/api/session/fetch-audio', async (req, res) => {
  try {
    const { sessionId, callId } = req.body;
    
    // 1. Fetch call data from Vapi
    const vapiResponse = await axios.get(
      `https://api.vapi.ai/call/${callId}`,
      {
        headers: {
          'Authorization': `Bearer ${process.env.VAPI_API_KEY}`
        }
      }
    );
    
    const recordingUrl = vapiResponse.data.artifact?.recordingUrl;
    
    if (!recordingUrl) {
      return res.status(404).json({ 
        error: 'No recording available from Vapi' 
      });
    }
    
    // 2. Download audio file from Vapi
    const audioResponse = await axios.get(recordingUrl, {
      responseType: 'arraybuffer'
    });
    
    // 3. Save to local storage
    const audioDir = path.join(__dirname, 'uploads', 'audio');
    if (!fs.existsSync(audioDir)) {
      fs.mkdirSync(audioDir, { recursive: true });
    }
    
    const ext = path.extname(new URL(recordingUrl).pathname) || '.mp3';
    const filename = `${sessionId}${ext}`;
    const filepath = path.join(audioDir, filename);
    
    fs.writeFileSync(filepath, Buffer.from(audioResponse.data));
    
    // 4. Update session document with audio path
    const session = await Session.findOne({ sessionId });
    if (session) {
      session.audioPath = `/api/audio/${filename}`;
      await session.save();
    }
    
    res.json({
      success: true,
      audioUrl: `/api/audio/${filename}`
    });
    
  } catch (error) {
    console.error('[Audio] Fetch error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch audio from Vapi' 
    });
  }
});
```

#### New Backend Endpoint: GET /api/audio/:filename

**Purpose**: Serve stored audio files to frontend

**Implementation**:
```javascript
app.get('/api/audio/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    const filepath = path.join(__dirname, 'uploads', 'audio', filename);
    
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ error: 'Audio file not found' });
    }
    
    // Set appropriate content type
    const ext = path.extname(filename);
    const contentType = ext === '.mp3' ? 'audio/mpeg' : 'audio/webm';
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Accept-Ranges', 'bytes');
    
    const stream = fs.createReadStream(filepath);
    stream.pipe(res);
    
  } catch (error) {
    console.error('[Audio] Serve error:', error);
    res.status(500).json({ error: 'Failed to serve audio file' });
  }
});
```

### Frontend Audio Fetching Flow

#### Updated InterviewSession Component

```typescript
const handleEnd = async () => {
  vapiRef.current?.stop();
  setCallStatus("ending");
  
  // Get Vapi call ID
  const callId = vapiRef.current?.callId;
  
  // Stop MediaRecorder as fallback
  if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
    mediaRecorderRef.current.stop();
  }
  
  try {
    // Wait for Vapi analysis
    if (!vapiAnalysis) await new Promise(r => setTimeout(r, 2000));
    
    const finalAnalysis = vapiAnalysis || {
      summary: null,
      structuredData: { keyPoints: [], strengths: [], improvements: [] },
    };
    
    // End session
    const response = await axios.post('http://localhost:5000/api/session/end', {
      sessionId, 
      vapiAnalysis: finalAnalysis, 
      transcript,
    });
    
    // Try to fetch audio from Vapi
    let audioUrl = null;
    if (callId) {
      try {
        const audioResponse = await axios.post(
          'http://localhost:5000/api/session/fetch-audio',
          { sessionId, callId }
        );
        audioUrl = audioResponse.data.audioUrl;
      } catch (err) {
        console.warn('[Audio] Failed to fetch from Vapi, using MediaRecorder fallback');
      }
    }
    
    // Pass results to dashboard
    onEnd({ 
      ...response.data.evaluation, 
      vapiAnalysis: finalAnalysis, 
      transcript,
      audioUrl: audioUrl,           // URL from Vapi (preferred)
      audioBlob: audioBlob          // Blob from MediaRecorder (fallback)
    });
    
  } catch (err) {
    console.error('[Session] End error:', err);
    alert('Error finalizing session');
  }
};
```

#### Updated ResultsDashboard Component

```typescript
const ResultsDashboard = ({ results, onReset }) => {
  const audioRef = useRef(null);
  const [audioUrl, setAudioUrl] = useState(null);
  
  // Create audio URL (prefer Vapi URL, fallback to Blob)
  useEffect(() => {
    if (results.audioUrl) {
      // Use Vapi audio URL directly
      setAudioUrl(`http://localhost:5000${results.audioUrl}`);
    } else if (results.audioBlob) {
      // Fallback to MediaRecorder blob
      const url = URL.createObjectURL(results.audioBlob);
      setAudioUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [results.audioUrl, results.audioBlob]);
  
  // Rest of component...
};
```

### Audio Retrieval Decision Flow

```
Interview ends
    ↓
Get Vapi callId
    ↓
POST /api/session/fetch-audio { sessionId, callId }
    ↓
Backend: GET https://api.vapi.ai/call/{callId}
    ↓
┌─────────────────────────────────────┐
│ Does Vapi have recording?           │
└─────────────────────────────────────┘
         │                    │
         │ YES                │ NO
         ↓                    ↓
Download from Vapi      Use MediaRecorder
recordingUrl            audioBlob
         │                    │
         ↓                    ↓
Save to backend         Pass Blob to
uploads/audio/          ResultsDashboard
         │                    │
         ↓                    ↓
Return audioUrl         Create object URL
         │                    │
         └────────┬───────────┘
                  ↓
         ResultsDashboard
         displays audio player
```

### MongoDB Schema Update

Add `audioPath` field to Session model:

```javascript
const SessionSchema = new mongoose.Schema({
  // ... existing fields ...
  
  audioPath: { 
    type: String,
    default: null 
  },
  
  // ... rest of schema ...
});
```

## Audio-Transcript Synchronization

### Design Approach

The transcript messages from Vapi include timestamps. We can use these timestamps to synchronize audio playback with transcript highlighting.

### Transcript Timestamp Structure

```typescript
interface TranscriptMessage {
  role: 'AI' | 'You';
  text: string;
  timestamp: Date;           // Absolute timestamp
  relativeTime?: number;     // Seconds from interview start
  duration?: number;         // Message duration in seconds
}
```

### Synchronization Algorithm

```typescript
// Calculate relative timestamps
function calculateRelativeTimestamps(
  transcript: TranscriptMessage[],
  sessionStartTime: Date
): TranscriptMessage[] {
  return transcript.map((msg, index) => {
    const relativeTime = (msg.timestamp.getTime() - sessionStartTime.getTime()) / 1000;
    
    // Calculate duration (time until next message)
    const nextMsg = transcript[index + 1];
    const duration = nextMsg
      ? (nextMsg.timestamp.getTime() - msg.timestamp.getTime()) / 1000
      : 5; // Default 5 seconds for last message
    
    return {
      ...msg,
      relativeTime,
      duration
    };
  });
}

// Find active message based on current playback time
function findActiveMessage(
  transcript: TranscriptMessage[],
  currentTime: number
): number {
  for (let i = 0; i < transcript.length; i++) {
    const msg = transcript[i];
    const nextMsg = transcript[i + 1];
    
    if (currentTime >= msg.relativeTime) {
      if (!nextMsg || currentTime < nextMsg.relativeTime) {
        return i; // Current message is active
      }
    }
  }
  return -1; // No active message
}
```

### Implementation in ResultsDashboard

```typescript
const ResultsDashboard = ({ results, onReset }) => {
  const [activeMessageIndex, setActiveMessageIndex] = useState(-1);
  const transcriptRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  // Calculate relative timestamps once
  const transcriptWithTiming = useMemo(() => {
    if (!results.sessionStartTime) return results.transcript;
    return calculateRelativeTimestamps(
      results.transcript,
      results.sessionStartTime
    );
  }, [results.transcript, results.sessionStartTime]);
  
  // Update active message during playback
  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      const activeIndex = findActiveMessage(
        transcriptWithTiming,
        currentTime
      );
      
      if (activeIndex !== activeMessageIndex) {
        setActiveMessageIndex(activeIndex);
        
        // Auto-scroll to active message
        if (transcriptRefs.current[activeIndex]) {
          transcriptRefs.current[activeIndex].scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
        }
      }
    }, 100); // Check every 100ms
    
    return () => clearInterval(interval);
  }, [isPlaying, currentTime, transcriptWithTiming, activeMessageIndex]);
  
  // Render transcript with highlighting
  return (
    <div className="transcript-container">
      {transcriptWithTiming.map((msg, i) => (
        <div
          key={i}
          ref={el => transcriptRefs.current[i] = el}
          className={`transcript-message ${
            i === activeMessageIndex ? 'active' : ''
          }`}
          onClick={() => {
            // Seek to message timestamp when clicked
            if (audioRef.current && msg.relativeTime !== undefined) {
              audioRef.current.currentTime = msg.relativeTime;
            }
          }}
        >
          <span className="role">{msg.role}</span>
          <p className="text">{msg.text}</p>
          {msg.relativeTime !== undefined && (
            <span className="timestamp">
              {formatAudioTime(msg.relativeTime)}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};
```

### CSS for Synchronized Highlighting

```css
.transcript-message {
  padding: 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.transcript-message:hover {
  background: rgba(255, 255, 255, 0.05);
}

.transcript-message.active {
  background: rgba(59, 130, 246, 0.2);
  border-left: 4px solid #3b82f6;
  transform: translateX(4px);
  box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
}

.transcript-message .timestamp {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.4);
  font-family: monospace;
}
```

## Error Handling Strategy

### Error Categories

1. **Network Errors**: API requests fail
2. **Data Validation Errors**: Invalid or missing session data
3. **Audio Errors**: Recording/playback failures
4. **Calculation Errors**: Division by zero, invalid metrics

### Error Handling Implementation

#### Backend Error Handling

```javascript
// Centralized error handler middleware
app.use((err, req, res, next) => {
  console.error('[Error]', err);
  
  // Determine error type and response
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.message
    });
  }
  
  if (err.name === 'MongoError') {
    return res.status(500).json({
      error: 'Database error',
      details: 'Failed to save session data'
    });
  }
  
  // Default error response
  res.status(500).json({
    error: 'Internal server error',
    details: err.message
  });
});

// Safe score calculation with error handling
function calculateScores(metrics) {
  try {
    // Validate input
    if (!metrics || typeof metrics !== 'object') {
      throw new Error('Invalid metrics object');
    }
    
    // Provide defaults for missing values
    const {
      eyeContactTicks = 0,
      totalTicks = 0,
      headMovementCount = 0,
      faceLostCount = 0,
      handNearFaceCount = 0,
      blinkCount = 0,
      sumConfidence = 0,
      sumEngagement = 0,
      tickCount = 0
    } = metrics;
    
    // Safe division helper
    const safeDivide = (numerator, denominator, defaultValue = 0) => {
      if (denominator === 0) return defaultValue;
      const result = numerator / denominator;
      return isFinite(result) ? result : defaultValue;
    };
    
    // Calculate scores with safe division
    const avgConfidence = Math.round(
      safeDivide(sumConfidence, tickCount, 0)
    );
    
    const avgEngagement = Math.round(
      safeDivide(sumEngagement, tickCount, 0)
    );
    
    const eyeContactRatio = safeDivide(eyeContactTicks, totalTicks, 0);
    const eyeContactScore = Math.round(eyeContactRatio * 100);
    
    // ... rest of calculation with safe operations ...
    
    return {
      overallScore: clamp(overallScore, 0, 100),
      eyeContactScore: clamp(eyeContactScore, 0, 100),
      headStabilityScore: clamp(headStabilityScore, 0, 100),
      focusScore: clamp(focusScore, 0, 100),
      avgConfidence: clamp(avgConfidence, 0, 100),
      avgEngagement: clamp(avgEngagement, 0, 100),
      blinkCount,
      suggestions
    };
    
  } catch (error) {
    console.error('[Score Calculation Error]', error);
    
    // Return safe default scores
    return {
      overallScore: 0,
      eyeContactScore: 0,
      headStabilityScore: 0,
      focusScore: 0,
      avgConfidence: 0,
      avgEngagement: 0,
      blinkCount: 0,
      suggestions: ['Unable to calculate scores due to insufficient data.']
    };
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
```

#### Frontend Error Handling

```typescript
const ResultsDashboard = ({ results, onReset }) => {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Validate results data
  useEffect(() => {
    try {
      if (!results) {
        throw new Error('No results data provided');
      }
      
      // Validate required fields
      const requiredFields = [
        'overallScore',
        'eyeContactScore',
        'headStabilityScore',
        'focusScore',
        'avgConfidence',
        'avgEngagement'
      ];
      
      for (const field of requiredFields) {
        if (results[field] === undefined || results[field] === null) {
          console.warn(`Missing field: ${field}, using default value 0`);
          results[field] = 0;
        }
      }
      
      setIsLoading(false);
      
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  }, [results]);
  
  // Audio error handling
  const handleAudioError = (e: Event) => {
    console.error('[Audio Error]', e);
    setError('Failed to load audio. The recording may be corrupted or unavailable.');
  };
  
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.addEventListener('error', handleAudioError);
    return () => audio.removeEventListener('error', handleAudioError);
  }, [audioUrl]);
  
  // Error state UI
  if (error) {
    return (
      <div className="error-container">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <h2>Error Loading Results</h2>
        <p>{error}</p>
        <button onClick={onReset}>Return to Home</button>
      </div>
    );
  }
  
  // Loading state UI
  if (isLoading) {
    return (
      <div className="loading-container">
        <Loader2 className="w-12 h-12 animate-spin" />
        <p>Loading results...</p>
      </div>
    );
  }
  
  // Normal render...
};
```

### Error Recovery Strategies

| Error Type | Recovery Strategy |
|------------|-------------------|
| Missing session data | Display warning, show zeros for missing scores |
| Audio fetch fails | Fall back to MediaRecorder blob |
| MediaRecorder fails | Continue without audio, log error |
| Score calculation error | Return default scores (all zeros) |
| Transcript empty | Display "No conversation data" message |
| Network timeout | Retry with exponential backoff (3 attempts) |
| Invalid score values | Clamp to 0-100 range |
| MongoDB connection lost | Queue updates in memory, retry on reconnect |

## Performance Considerations

### Frontend Performance Optimizations

#### 1. Memoization

```typescript
// Memoize expensive calculations
const chartData = useMemo(() => {
  return [
    { name: 'Eye Contact', score: eyeScore, fill: '#3b82f6' },
    { name: 'Head Stability', score: headScore, fill: '#8b5cf6' },
    { name: 'Focus', score: focScore, fill: '#10b981' },
    { name: 'Confidence', score: confScore, fill: '#f59e0b' },
    { name: 'Engagement', score: engScore, fill: '#ec4899' },
  ];
}, [eyeScore, headScore, focScore, confScore, engScore]);

// Memoize transcript processing
const processedTranscript = useMemo(() => {
  return transcript.reduce((acc, msg) => {
    if (acc.length > 0 && acc[acc.length - 1].role === msg.role) {
      acc[acc.length - 1].text += ' ' + msg.text;
      return acc;
    }
    acc.push({ ...msg });
    return acc;
  }, []);
}, [transcript]);
```

#### 2. Debouncing Audio Updates

```typescript
// Debounce progress bar updates
const [debouncedTime, setDebouncedTime] = useState(0);

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedTime(currentTime);
  }, 100); // Update UI every 100ms instead of every frame
  
  return () => clearTimeout(timer);
}, [currentTime]);
```

#### 3. Lazy Loading Audio

```typescript
// Only load audio when player is visible
const [audioLoaded, setAudioLoaded] = useState(false);
const audioSectionRef = useRef(null);

useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !audioLoaded) {
        setAudioLoaded(true);
      }
    },
    { threshold: 0.1 }
  );
  
  if (audioSectionRef.current) {
    observer.observe(audioSectionRef.current);
  }
  
  return () => observer.disconnect();
}, [audioLoaded]);
```

#### 4. Virtual Scrolling for Large Transcripts

```typescript
// Use react-window for large transcript lists
import { FixedSizeList } from 'react-window';

const TranscriptList = ({ messages }) => {
  const Row = ({ index, style }) => (
    <div style={style} className="transcript-message">
      <span className="role">{messages[index].role}</span>
      <p>{messages[index].text}</p>
    </div>
  );
  
  return (
    <FixedSizeList
      height={600}
      itemCount={messages.length}
      itemSize={80}
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
};
```

### Backend Performance Optimizations

#### 1. Database Indexing

```javascript
// Add indexes for faster queries
SessionSchema.index({ sessionId: 1 });
SessionSchema.index({ isActive: 1 });
SessionSchema.index({ createdAt: -1 });
```

#### 2. Batch Metric Updates

```javascript
// Instead of updating on every tick, batch updates
let metricsBuffer = {};
let updateTimer = null;

function bufferMetricsUpdate(sessionId, metrics) {
  if (!metricsBuffer[sessionId]) {
    metricsBuffer[sessionId] = { ...metrics };
  } else {
    // Accumulate metrics
    Object.keys(metrics).forEach(key => {
      metricsBuffer[sessionId][key] = 
        (metricsBuffer[sessionId][key] || 0) + metrics[key];
    });
  }
  
  // Flush buffer every 5 seconds
  if (!updateTimer) {
    updateTimer = setTimeout(async () => {
      await flushMetricsBuffer();
      updateTimer = null;
    }, 5000);
  }
}

async function flushMetricsBuffer() {
  const updates = Object.entries(metricsBuffer);
  metricsBuffer = {};
  
  await Promise.all(
    updates.map(([sessionId, metrics]) =>
      Session.updateOne(
        { sessionId },
        { $inc: metrics }
      )
    )
  );
}
```

#### 3. Audio File Compression

```javascript
// Compress audio files before storage
const ffmpeg = require('fluent-ffmpeg');

function compressAudio(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .audioCodec('libmp3lame')
      .audioBitrate('64k')
      .audioChannels(1)
      .audioFrequency(22050)
      .on('end', resolve)
      .on('error', reject)
      .save(outputPath);
  });
}
```

#### 4. Caching Strategy

```javascript
// Cache session results for quick retrieval
const NodeCache = require('node-cache');
const sessionCache = new NodeCache({ stdTTL: 600 }); // 10 min TTL

app.get('/api/session/:sessionId', async (req, res) => {
  const { sessionId } = req.params;
  
  // Check cache first
  const cached = sessionCache.get(sessionId);
  if (cached) {
    return res.json(cached);
  }
  
  // Fetch from database
  const session = await Session.findOne({ sessionId });
  
  if (session) {
    sessionCache.set(sessionId, session);
    res.json(session);
  } else {
    res.status(404).json({ error: 'Session not found' });
  }
});
```

### Performance Metrics & Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Dashboard load time | < 2 seconds | Time to interactive |
| Audio fetch time | < 3 seconds | From Vapi API call to playback ready |
| Score calculation | < 100ms | Backend processing time |
| Metrics update latency | < 500ms | Frontend to MongoDB |
| Transcript render | < 1 second | For 100+ messages |
| Memory usage | < 100MB | Frontend heap size |
| Audio file size | < 5MB | After compression |

## Score Calculation Algorithm

### calculateScores Function (Backend)

```javascript
function calculateScores(metrics) {
  const {
    eyeContactTicks,
    totalTicks,
    headMovementCount,
    faceLostCount,
    handNearFaceCount,
    blinkCount,
    sumConfidence,
    sumEngagement,
    tickCount
  } = metrics;
  
  // 1. Average Confidence & Engagement
  const avgConfidence = tickCount > 0 
    ? Math.round(sumConfidence / tickCount) 
    : 0;
  
  const avgEngagement = tickCount > 0 
    ? Math.round(sumEngagement / tickCount) 
    : 0;
  
  // 2. Eye Contact Score (percentage of time with eye contact)
  const eyeContactRatio = totalTicks > 0 
    ? eyeContactTicks / totalTicks 
    : 0;
  const eyeContactScore = Math.round(eyeContactRatio * 100);
  
  // 3. Head Stability Score (penalize excessive movement)
  const headStabilityScore = Math.max(0, 100 - (headMovementCount * 3));
  
  // 4. Focus Score (based on blink rate and distractions)
  const sessionMinutes = totalTicks / 60;
  const blinkRate = sessionMinutes > 0 
    ? blinkCount / sessionMinutes 
    : 0;
  
  let blinkScore = 100;
  if (blinkRate < 5) blinkScore = 70;   // Too low (stress/focus)
  if (blinkRate > 30) blinkScore = 60;  // Too high (distraction)
  
  const distractionScore = Math.max(
    0, 
    100 - (handNearFaceCount * 5) - (faceLostCount * 10)
  );
  
  const focusScore = Math.round(
    (blinkScore * 0.4) + (distractionScore * 0.6)
  );
  
  // 5. Behavioral Overall (weighted average of behavioral metrics)
  const behavioralOverall = 
    (eyeContactScore * 0.4) + 
    (headStabilityScore * 0.3) + 
    (focusScore * 0.3);
  
  // 6. Overall Score (behavioral + AI metrics)
  const overallScore = Math.round(
    (behavioralOverall * 0.6) + 
    (avgConfidence * 0.2) + 
    (avgEngagement * 0.2)
  );
  
  // 7. Generate Suggestions
  const suggestions = [];
  if (eyeContactRatio < 0.6) {
    suggestions.push("Try to maintain consistent eye contact.");
  }
  if (headMovementCount > 10) {
    suggestions.push("Reduce frequent head movements to appear more focused.");
  }
  if (blinkRate < 5) {
    suggestions.push("Relax your eyes; your blink rate is quite low.");
  }
  if (avgConfidence < 60) {
    suggestions.push("Work on projecting more confidence through posture and eye contact.");
  }
  if (avgEngagement < 50) {
    suggestions.push("Interact more actively with the interviewer.");
  }
  if (suggestions.length === 0) {
    suggestions.push("Great work! You maintained a high level of professionalism.");
  }
  
  return {
    overallScore,
    eyeContactScore,
    headStabilityScore,
    focusScore,
    avgConfidence,
    avgEngagement,
    blinkCount,
    suggestions
  };
}
```

### Score Weighting Configuration

```javascript
const SCORE_WEIGHTS = {
  // Behavioral component weights
  behavioral: {
    eyeContact: 0.4,
    headStability: 0.3,
    focus: 0.3
  },
  
  // Overall score weights
  overall: {
    behavioral: 0.6,
    confidence: 0.2,
    engagement: 0.2
  },
  
  // Focus sub-component weights
  focus: {
    blinkRate: 0.4,
    distraction: 0.6
  }
};

// Validation: All weights must sum to 1.0
function validateWeights(weights) {
  const sum = Object.values(weights).reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1.0) > 0.001) {
    throw new Error(`Weights must sum to 1.0, got ${sum}`);
  }
}
```

### Score Clamping & Validation

```javascript
// Frontend score validation
function validateAndClampScore(score) {
  if (score === null || score === undefined) return 0;
  if (!isFinite(score)) return 0;
  return Math.min(100, Math.max(0, Math.round(score)));
}

// Apply to all scores
const overall = validateAndClampScore(results.overallScore);
const eyeScore = validateAndClampScore(results.eyeContactScore);
const headScore = validateAndClampScore(results.headStabilityScore);
const focScore = validateAndClampScore(results.focusScore);
const confScore = validateAndClampScore(results.avgConfidence);
const engScore = validateAndClampScore(results.avgEngagement);
```



## Testing Strategy

### Unit Testing

#### Backend Score Calculation Tests

```javascript
describe('calculateScores', () => {
  test('should return zero scores when totalTicks is zero', () => {
    const metrics = {
      eyeContactTicks: 0,
      totalTicks: 0,
      headMovementCount: 0,
      faceLostCount: 0,
      handNearFaceCount: 0,
      blinkCount: 0,
      sumConfidence: 0,
      sumEngagement: 0,
      tickCount: 0
    };
    
    const result = calculateScores(metrics);
    
    expect(result.overallScore).toBe(0);
    expect(result.eyeContactScore).toBe(0);
    expect(result.avgConfidence).toBe(0);
  });
  
  test('should calculate correct eye contact score', () => {
    const metrics = {
      eyeContactTicks: 80,
      totalTicks: 100,
      headMovementCount: 0,
      faceLostCount: 0,
      handNearFaceCount: 0,
      blinkCount: 0,
      sumConfidence: 0,
      sumEngagement: 0,
      tickCount: 0
    };
    
    const result = calculateScores(metrics);
    
    expect(result.eyeContactScore).toBe(80);
  });
  
  test('should clamp head stability score to minimum 0', () => {
    const metrics = {
      eyeContactTicks: 0,
      totalTicks: 100,
      headMovementCount: 50, // Would result in negative score
      faceLostCount: 0,
      handNearFaceCount: 0,
      blinkCount: 0,
      sumConfidence: 0,
      sumEngagement: 0,
      tickCount: 0
    };
    
    const result = calculateScores(metrics);
    
    expect(result.headStabilityScore).toBe(0);
    expect(result.headStabilityScore).toBeGreaterThanOrEqual(0);
  });
  
  test('should produce idempotent results', () => {
    const metrics = {
      eyeContactTicks: 150,
      totalTicks: 200,
      headMovementCount: 5,
      faceLostCount: 2,
      handNearFaceCount: 3,
      blinkCount: 45,
      sumConfidence: 15000,
      sumEngagement: 16000,
      tickCount: 200
    };
    
    const result1 = calculateScores(metrics);
    const result2 = calculateScores(metrics);
    
    expect(result1).toEqual(result2);
  });
  
  test('should handle invalid metrics gracefully', () => {
    const result = calculateScores(null);
    
    expect(result.overallScore).toBe(0);
    expect(result.suggestions).toContain('Unable to calculate scores');
  });
});
```

#### Frontend Component Tests

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ResultsDashboard from './ResultsDashboard';

describe('ResultsDashboard', () => {
  const mockResults = {
    overallScore: 85,
    eyeContactScore: 90,
    headStabilityScore: 85,
    focusScore: 80,
    avgConfidence: 82,
    avgEngagement: 88,
    blinkCount: 45,
    suggestions: ['Great work!'],
    vapiAnalysis: {
      summary: 'Excellent performance',
      structuredData: {
        keyPoints: [],
        strengths: ['Clear communication'],
        improvements: []
      }
    },
    transcript: [
      { role: 'AI', text: 'Hello', timestamp: new Date() },
      { role: 'You', text: 'Hi', timestamp: new Date() }
    ]
  };
  
  test('should render all score cards', () => {
    render(<ResultsDashboard results={mockResults} onReset={() => {}} />);
    
    expect(screen.getByText('Eye Contact')).toBeInTheDocument();
    expect(screen.getByText('Head Stability')).toBeInTheDocument();
    expect(screen.getByText('Focus')).toBeInTheDocument();
    expect(screen.getByText('Confidence')).toBeInTheDocument();
    expect(screen.getByText('Engagement')).toBeInTheDocument();
  });
  
  test('should display overall score', () => {
    render(<ResultsDashboard results={mockResults} onReset={() => {}} />);
    
    expect(screen.getByText('85')).toBeInTheDocument();
  });
  
  test('should handle missing audio gracefully', () => {
    render(<ResultsDashboard results={mockResults} onReset={() => {}} />);
    
    // Audio player should not be visible
    expect(screen.queryByText('Interview Audio Recording')).not.toBeInTheDocument();
  });
  
  test('should display audio player when audio is available', () => {
    const resultsWithAudio = {
      ...mockResults,
      audioBlob: new Blob(['audio data'], { type: 'audio/webm' })
    };
    
    render(<ResultsDashboard results={resultsWithAudio} onReset={() => {}} />);
    
    expect(screen.getByText('Interview Audio Recording')).toBeInTheDocument();
  });
  
  test('should clamp invalid scores to 0-100 range', () => {
    const invalidResults = {
      ...mockResults,
      overallScore: 150,
      eyeContactScore: -10
    };
    
    render(<ResultsDashboard results={invalidResults} onReset={() => {}} />);
    
    // Should display clamped values
    expect(screen.getByText('100')).toBeInTheDocument(); // Clamped from 150
  });
});
```

### Integration Testing

#### End-to-End Session Flow Test

```javascript
describe('Interview Session Integration', () => {
  test('should complete full interview flow', async () => {
    // 1. Start session
    const startResponse = await axios.post('http://localhost:5000/api/session/start');
    const { sessionId } = startResponse.data;
    expect(sessionId).toBeDefined();
    
    // 2. Send metrics updates
    for (let i = 0; i < 10; i++) {
      await axios.post('http://localhost:5000/api/session/update', {
        sessionId,
        metrics: {
          eyeContactTicks: 1,
          totalTicks: 1,
          headMovementCount: 0,
          faceLostCount: 0,
          handMovementCount: 0,
          blinkCount: 0,
          confidence: 75,
          engagement: 80
        }
      });
    }
    
    // 3. End session
    const endResponse = await axios.post('http://localhost:5000/api/session/end', {
      sessionId,
      transcript: [
        { role: 'AI', text: 'Hello' },
        { role: 'You', text: 'Hi' }
      ],
      vapiAnalysis: {
        summary: 'Good performance',
        structuredData: {
          keyPoints: [],
          strengths: ['Clear'],
          improvements: []
        }
      }
    });
    
    // 4. Verify evaluation
    expect(endResponse.data.evaluation).toBeDefined();
    expect(endResponse.data.evaluation.overallScore).toBeGreaterThan(0);
    expect(endResponse.data.evaluation.eyeContactScore).toBeGreaterThan(0);
  });
});
```

### Property-Based Testing

```javascript
const fc = require('fast-check');

describe('Score Calculation Properties', () => {
  test('scores should always be between 0 and 100', () => {
    fc.assert(
      fc.property(
        fc.record({
          eyeContactTicks: fc.nat(1000),
          totalTicks: fc.nat(1000),
          headMovementCount: fc.nat(100),
          faceLostCount: fc.nat(100),
          handNearFaceCount: fc.nat(100),
          blinkCount: fc.nat(200),
          sumConfidence: fc.nat(100000),
          sumEngagement: fc.nat(100000),
          tickCount: fc.nat(1000)
        }),
        (metrics) => {
          const result = calculateScores(metrics);
          
          expect(result.overallScore).toBeGreaterThanOrEqual(0);
          expect(result.overallScore).toBeLessThanOrEqual(100);
          expect(result.eyeContactScore).toBeGreaterThanOrEqual(0);
          expect(result.eyeContactScore).toBeLessThanOrEqual(100);
          expect(result.headStabilityScore).toBeGreaterThanOrEqual(0);
          expect(result.headStabilityScore).toBeLessThanOrEqual(100);
        }
      )
    );
  });
  
  test('calculation should be deterministic', () => {
    fc.assert(
      fc.property(
        fc.record({
          eyeContactTicks: fc.nat(1000),
          totalTicks: fc.nat(1000),
          headMovementCount: fc.nat(100),
          faceLostCount: fc.nat(100),
          handNearFaceCount: fc.nat(100),
          blinkCount: fc.nat(200),
          sumConfidence: fc.nat(100000),
          sumEngagement: fc.nat(100000),
          tickCount: fc.nat(1000)
        }),
        (metrics) => {
          const result1 = calculateScores(metrics);
          const result2 = calculateScores(metrics);
          
          expect(result1).toEqual(result2);
        }
      )
    );
  });
});
```

## Deployment Considerations

### Environment Variables

```bash
# Backend .env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai_interview_db
VAPI_API_KEY=your_vapi_api_key_here
VAPI_WORKFLOW_ID=your_workflow_id_here
AUDIO_STORAGE_PATH=./uploads/audio
MAX_AUDIO_SIZE_MB=50
```

### Production Checklist

- [ ] Configure MongoDB connection string for production
- [ ] Set up audio file storage (local or cloud: S3, GCS, Azure Blob)
- [ ] Enable CORS for production frontend domain
- [ ] Add rate limiting to API endpoints
- [ ] Set up error logging (Sentry, LogRocket)
- [ ] Configure audio file cleanup cron job (delete old files)
- [ ] Enable HTTPS for audio streaming
- [ ] Add authentication/authorization for session access
- [ ] Set up database backups
- [ ] Configure CDN for audio file delivery
- [ ] Add monitoring for API response times
- [ ] Set up alerts for failed audio fetches from Vapi

### Scalability Considerations

#### Horizontal Scaling

```
Load Balancer
    ↓
┌───────────────────────────────────┐
│  Backend Instance 1               │
│  Backend Instance 2               │
│  Backend Instance 3               │
└───────────────────────────────────┘
    ↓
MongoDB Replica Set
    ↓
Shared Audio Storage (S3/GCS)
```

#### Database Sharding Strategy

```javascript
// Shard by sessionId for even distribution
db.sessions.createIndex({ sessionId: "hashed" });
sh.shardCollection("ai_interview_db.sessions", { sessionId: "hashed" });
```

#### Audio Storage Strategy

**Option 1: Local Storage (Development)**
- Store in `backend/uploads/audio/`
- Serve via Express static middleware
- Simple but not scalable

**Option 2: Cloud Storage (Production)**
- Upload to S3/GCS after fetching from Vapi
- Generate signed URLs for frontend access
- Automatic cleanup with lifecycle policies
- CDN integration for faster delivery

```javascript
// S3 Upload Example
const AWS = require('aws-sdk');
const s3 = new AWS.S3();

async function uploadToS3(audioBuffer, sessionId) {
  const params = {
    Bucket: 'interview-audio-recordings',
    Key: `${sessionId}.mp3`,
    Body: audioBuffer,
    ContentType: 'audio/mpeg',
    ACL: 'private'
  };
  
  const result = await s3.upload(params).promise();
  return result.Location;
}

// Generate signed URL for frontend
function getSignedUrl(sessionId) {
  const params = {
    Bucket: 'interview-audio-recordings',
    Key: `${sessionId}.mp3`,
    Expires: 3600 // 1 hour
  };
  
  return s3.getSignedUrl('getObject', params);
}
```

### Monitoring & Observability

#### Key Metrics to Track

1. **Session Metrics**
   - Sessions started per hour
   - Sessions completed per hour
   - Average session duration
   - Session completion rate

2. **Audio Metrics**
   - Audio fetch success rate from Vapi
   - MediaRecorder fallback usage rate
   - Average audio file size
   - Audio playback errors

3. **Performance Metrics**
   - API response times (p50, p95, p99)
   - Score calculation time
   - Database query latency
   - Frontend load time

4. **Error Metrics**
   - API error rate by endpoint
   - Audio fetch failures
   - Score calculation errors
   - Frontend JavaScript errors

#### Logging Strategy

```javascript
// Structured logging with Winston
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'interview-backend' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Log session events
logger.info('Session started', {
  sessionId,
  timestamp: new Date().toISOString()
});

logger.info('Session ended', {
  sessionId,
  duration: elapsedSeconds,
  overallScore: evaluation.overallScore,
  audioSource: audioUrl ? 'vapi' : 'mediarecorder'
});

// Log errors with context
logger.error('Audio fetch failed', {
  sessionId,
  callId,
  error: error.message,
  stack: error.stack
});
```

## Security Considerations

### Data Privacy

- Audio recordings contain sensitive personal information
- Implement data retention policies (auto-delete after 30 days)
- Encrypt audio files at rest
- Use HTTPS for all audio transfers
- Implement user consent for recording

### Access Control

```javascript
// Middleware to verify session ownership
function verifySessionAccess(req, res, next) {
  const { sessionId } = req.params;
  const userId = req.user.id; // From authentication middleware
  
  Session.findOne({ sessionId, userId }, (err, session) => {
    if (!session) {
      return res.status(403).json({ error: 'Access denied' });
    }
    next();
  });
}

// Protected audio endpoint
app.get('/api/audio/:filename', verifySessionAccess, (req, res) => {
  // Serve audio file
});
```

### Input Validation

```javascript
// Validate metrics update request
const metricsSchema = Joi.object({
  sessionId: Joi.string().required(),
  metrics: Joi.object({
    eyeContactTicks: Joi.number().min(0).max(1),
    totalTicks: Joi.number().min(0).max(1),
    headMovementCount: Joi.number().min(0).max(1),
    faceLostCount: Joi.number().min(0).max(1),
    handMovementCount: Joi.number().min(0).max(1),
    blinkCount: Joi.number().min(0).max(1),
    confidence: Joi.number().min(0).max(100),
    engagement: Joi.number().min(0).max(100)
  }).required()
});

app.post('/api/session/update', (req, res) => {
  const { error } = metricsSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  // Process update
});
```

## Future Enhancements

### Phase 2 Features

1. **Advanced Audio Features**
   - Speech-to-text with word-level timestamps
   - Sentiment analysis on candidate responses
   - Speaking pace and filler word detection
   - Voice tone analysis

2. **Enhanced Transcript Synchronization**
   - Word-level highlighting during playback
   - Click on word to jump to that moment in audio
   - Transcript search with audio navigation

3. **Comparative Analytics**
   - Compare current session with previous sessions
   - Industry benchmarks for scores
   - Improvement tracking over time

4. **Export Options**
   - Video recording with overlay metrics
   - Detailed PDF report with charts
   - Share results via unique link

5. **Real-time Coaching**
   - Live feedback during interview
   - Posture correction prompts
   - Eye contact reminders

### Technical Debt & Refactoring

- Extract audio handling into separate service
- Implement WebSocket for real-time metrics streaming
- Add GraphQL API for flexible data queries
- Migrate to TypeScript for better type safety
- Implement service worker for offline support

## Conclusion

This design document provides a comprehensive blueprint for implementing the Dynamic Results Dashboard feature. The key innovations include:

1. **True Dynamic Scoring**: All scores calculated from real behavioral metrics, no hardcoded values
2. **Dual Audio Strategy**: Vapi audio as primary source with MediaRecorder fallback
3. **Audio-Transcript Sync**: Timestamp-based highlighting for enhanced review experience
4. **Robust Error Handling**: Graceful degradation at every layer
5. **Performance Optimized**: Memoization, lazy loading, and efficient rendering

The implementation follows best practices for scalability, security, and maintainability, ensuring the system can grow with future requirements while maintaining excellent user experience.
