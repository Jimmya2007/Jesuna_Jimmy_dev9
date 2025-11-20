# 🔥 Video Data Migration Script

This script migrates all your video lesson data from the app code to Firestore database.

## 📋 Prerequisites

1. **Firebase Admin SDK Setup**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Select your project
   - Go to **Project Settings** > **Service Accounts**
   - Click **Generate new private key**
   - Download the JSON file and save it as `serviceAccountKey.json` in this folder

2. **Install Dependencies**
   ```bash
   npm install firebase-admin
   ```

## 🚀 How to Run

### Option 1: Direct Execution
```bash
cd scripts/migration
npx ts-node migrateVideoData.ts
```

### Option 2: Add to package.json
Add this script to your `package.json`:
```json
{
  "scripts": {
    "migrate:videos": "ts-node scripts/migration/migrateVideoData.ts"
  }
}
```

Then run:
```bash
npm run migrate:videos
```

## ⚙️ Configuration

Before running, update these values in `migrateVideoData.ts`:

```typescript
// Replace with your actual Firebase project ID
projectId: 'your-project-id'

// Make sure serviceAccountKey.json is in the same folder
const serviceAccount = require('./serviceAccountKey.json')
```

## 📊 What This Script Does

1. **Creates Subject Collections**
   - Mathématiques
   - Physique-Chimie  
   - Histoire
   - SVT

2. **Creates Chapter Documents**
   - Fonctions et limites
   - Dérivées
   - Intégrales
   - Thermodynamique
   - La Seconde Guerre mondiale
   - Génétique et évolution

3. **Creates Lesson Documents**
   - All lessons with content, exercises, and duration
   - Video data (single videos and multiple video arrays)
   - Proper timestamps and metadata

## 📁 Firestore Structure Created

```
/subjects/{subjectId}/
├── chapters/{chapterId}/
│   ├── lessons/{lessonId}/
│   │   ├── videos: [
│   │   │   {
│   │   │     id: "video-1",
│   │   │     title: "Vidéo 1", 
│   │   │     url: "https://youtu.be/...",
│   │   │     duration: "12 min"
│   │   │   }
│   │   │ ]
│   │   ├── content: "Lesson content..."
│   │   ├── exercises: 18
│   │   └── ...metadata
```

## 🔒 Security Rules

After migration, apply these Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Educational content - read access for authenticated users
    match /subjects/{subjectId} {
      allow read: if request.auth != null;
      
      match /chapters/{chapterId} {
        allow read: if request.auth != null;
        
        match /lessons/{lessonId} {
          allow read: if request.auth != null;
        }
      }
    }
    
    // User progress tracking
    match /userProgress/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 📈 Expected Output

```
🚀 Starting video data migration...
📚 Migrating chapter: Fonctions et limites
  📖 Adding lesson: Introduction aux fonctions
    🎥 Added 2 videos
  📖 Adding lesson: Domaine et image d'une fonction
    🎥 Added 2 videos
✅ Chapter "Fonctions et limites" migrated successfully

🎉 Migration completed successfully!
📊 Summary:
   • 6 chapters migrated
   • 15 lessons created
   • 25 videos added
```

## 🔄 Re-running the Script

- **Safe to re-run**: Uses `merge: true` for subjects
- **Updates existing data**: Overwrites lessons with new data
- **No duplicates**: Same IDs will be updated, not duplicated

## 🗑️ When to Delete

Keep this script until:
- ✅ Your app is fully production-ready
- ✅ Data structure is completely stable  
- ✅ You have other backup methods
- ✅ 6+ months after last use

## 🆘 Troubleshooting

**Error: "Cannot find module './serviceAccountKey.json'"**
- Download your Firebase service account key
- Place it in the same folder as this script

**Error: "Permission denied"**
- Check your Firestore security rules
- Ensure the service account has proper permissions

**Error: "Project not found"**
- Update the `projectId` in the script
- Verify your Firebase project is active
