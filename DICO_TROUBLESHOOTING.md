# 🐛 Dico Chat - Troubleshooting Guide

## Issue: "Dico is not responding"

### ✅ What I Fixed

1. **Enter Key Handler** - Improved to prevent default behavior
2. **Error Logging** - Added console logs to debug
3. **Error Messages** - Better user feedback with emoji

### 🔍 How to Debug

Open your browser console (F12) and check for:

```javascript
// When you type and press Enter, you should see:
"Sending message: your question"
"Response generated: ..."

// If blocked, you'll see:
"Send blocked: { hasInput: true/false, isChatLoading: true/false, hasPdf: true/false }"
```

### ✅ Checklist - Why Dico Might Not Respond

1. **PDF Not Loaded?**
   - Make sure you've uploaded a PDF first
   - Check: You should see the welcome message
   - Fix: Upload a PDF document

2. **Dico Panel Closed?**
   - Check: Panel on the right side visible?
   - Fix: Click the ink drop icon in header

3. **Empty Message?**
   - Check: Did you type something?
   - Fix: Type a message before pressing Enter or clicking send

4. **Already Loading?**
   - Check: Do you see "Resonating..." animation?
   - Fix: Wait for previous response to complete

5. **Button Not Clicking?**
   - Fix: Try pressing **Enter** key instead
   - Or click the arrow button on the right

### 🎯 How to Use Dico Properly

#### Step-by-Step:

1. **Upload a PDF**
   ```
   Click "Initialize Neural Link"
   → Select PDF file
   → Wait for analysis
   → See welcome message from Dico
   ```

2. **Open Chat Panel**
   ```
   Click ink drop icon in top right
   → Panel slides in from right
   → You see "DICO MIND" header
   → Input box at bottom
   ```

3. **Send Message**
   ```
   Type in input box: "What is this about?"
   → Press Enter (or click arrow button)
   → See your message appear
   → Wait 1-2 seconds
   → See "Resonating..." animation
   → Get Dico's response
   ```

### 🧪 Test Messages

Try these to test if Dico is working:

1. **"hello"** - Simple greeting
2. **"What is this document about?"** - Document summary
3. **"Who are you?"** - Identity explanation
4. **"help"** - Capability list
5. **"explain this"** - Context explanation

### ⚡ Quick Fixes

**If Dico STILL not responding:**

1. **Refresh the page**
   - Press F5 or Ctrl+R
   - Upload PDF again

2. **Clear cache**
   - Ctrl+Shift+Delete
   - Clear cached files
   - Reload page

3. **Check console for errors**
   - Press F12
   - Look for red errors
   - Share error message

4. **Try different browser**
   - Chrome (recommended)
   - Firefox
   - Edge

### 📊 Expected Behavior

**Normal Chat Flow:**

```
You: "hello"
[1-2 second delay]
Dico: [Animated dots] "Resonating..."
[Response appears]
Dico: "🤝 I'm here to help! Here's what I can do..."
```

**What You Should See:**

1. ✅ Your message appears immediately (grey bubble on right)
2. ✅ "Resonating..." animation appears (blue dots)
3. ✅ Dico's response appears (white bubble on left with emoji)
4. ✅ Scroll automatically to latest message

### 🔧 Developer Debug

If you're technically inclined, check:

```javascript
// In browser console:

// Check if PDF loaded
console.log('PDF loaded:', !!pdfDoc);

// Check document context
console.log('Document context:', docContext);

// Check current page
console.log('Current page:', currentPage);

// Test send function manually
sendChatMessage();
```

### ✨ Working Example

**Me:** "What is this document about?"

**Dico:** 
```
📚 This document "Introduction to Machine Learning" 
is a book or academic text that discusses: machine 
learning fundamentals, neural networks, supervised 
learning methods...

It spans 247 pages and I've analyzed its complete 
structure. I can help you navigate sections, clarify 
concepts, or provide context for any part of the text. 
What would you like to explore?
```

### 🆘 Still Not Working?

If Dico still not responding after all this:

1. **Share error message** from console (F12)
2. **Share screenshot** of what you see
3. **Describe**: What happens when you press Enter?
4. **Check**: Does the send button work?
5. **Try**: Different PDF file

---

## Quick Summary

**Most Common Issue:** PDF not loaded yet
**Fix:** Make sure to upload PDF first!

**Second Issue:** Panel closed
**Fix:** Click ink drop icon to open

**Third Issue:** Enter key not working  
**Fix:** Click the arrow button instead

---

**After fixing, Dico should respond in 1-2 seconds!** ✅
