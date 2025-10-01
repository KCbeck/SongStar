# Dropbox Integration Setup

🎯 **Current Status: Demo Mode Active**

Your SongStar app is currently running in Dropbox Demo Mode. You can test the integration flow, but files won't actually be saved to Dropbox. Follow the steps below to enable real Dropbox integration.

## Quick Test (Demo Mode)

1. Go to your SongStar app
2. Create a song with a title and some content
3. Scroll to the "Dropbox Integration (Demo Mode)" section
4. Click "Connect to Dropbox (Demo)" to see how the setup process works

## Enable Real Dropbox Integration

### Step 1: Create a Dropbox App
1. Go to https://www.dropbox.com/developers/apps
2. Click "Create app"
3. Choose **"Scoped access"**
4. Choose **"App folder"** (recommended for security)
5. Name your app (e.g., "SongStar App")
6. Click "Create app"

### Step 2: Configure Your App
1. In your app's settings page, find the **"App key"**
2. Copy this key (looks like: `abc123def456gh78`)
3. Under **"OAuth 2"**, add these redirect URIs:
   - For local development: `http://localhost:3000`
   - For production: `https://yourdomain.com` (replace with your actual domain)

### Step 3: Update Your Code
1. Open `/src/components/SongExporter.js`
2. Find this line (around line 4):
   ```javascript
   const DROPBOX_APP_KEY = 'demo-key-for-testing';
   ```
3. Replace it with your actual app key:
   ```javascript
   const DROPBOX_APP_KEY = 'your_actual_app_key_here';
   ```

### Step 4: Test Real Integration
1. Restart your app (`npm start`)
2. Create a song and try the Dropbox save features
3. Check your Dropbox to see the files in `/Apps/YourAppName/SongStar/`

## How It Works

### Demo Mode Features
- ✅ Shows complete integration UI
- ✅ Simulates authentication flow
- ✅ Demonstrates file organization structure
- ❌ Doesn't actually save to Dropbox

### Production Mode Features
- ✅ Real OAuth authentication with Dropbox
- ✅ Actual file uploads to your Dropbox
- ✅ Organized folder structure: `/Apps/YourAppName/SongStar/`
- ✅ Error handling and token management

## File Organization

Files are saved to Dropbox in this structure:
```
/Apps/YourAppName/SongStar/
├── song_name.txt (individual songs)
├── song_name/
│   ├── song_name.txt
│   ├── recording_1.wav
│   └── recording_2.wav
```

## Required Permissions

In your Dropbox app settings, ensure these permissions are enabled:
- `files.content.write` - Required for uploading files
- `files.content.read` - Optional, for reading files back
- `account_info.read` - Optional, for showing user info

## Troubleshooting

**"Pop-up blocked" errors**: 
- Allow pop-ups for your domain in browser settings

**"Authentication failed"**: 
- Check that your App key is correct
- Verify redirect URI matches your domain exactly
- Make sure your Dropbox app is in "Development" or "Production" status

**"Upload failed"**: 
- Check internet connection
- Verify Dropbox service status
- Check browser console for detailed error messages

**Still in Demo Mode?**:
- Make sure you replaced `'demo-key-for-testing'` with your actual app key
- Restart your development server after changing the code

## Security Notes

- ✅ Access tokens are stored locally in browser
- ✅ Users can disconnect at any time
- ✅ App folder scope limits access to designated folder only
- ✅ No server-side storage of user credentials

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify your Dropbox app configuration
3. Test with a simple song first
4. Ensure pop-ups are allowed