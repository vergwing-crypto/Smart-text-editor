# Smart Text Editor

Smart web editor of text with live statistics, voice input and smart clipboard.
A portfolio project that demonstrates work with React, TypeScript and native Browser API without heavy dependencies.
It is better to test and verify using the Google browser.

 **Demo:** https://smart-texteditor.netlify.app/

## Opportunities

- **Live statistics:** symbols, words, sentences and reading time - recalculation at each keystroke
- **Voice input:** dictating text through the Web Speech API
- **Graceful Degradation:** if speech recognition servers are not available (network error), Demo Mode is enabled — dictation simulation
- **Smart clipboard:** history of up to 20 elements with save in localStorage and single-click insert
- **Productivity:** statistics via `useMemo`, logic is put into custom hooks

## Technological Stack

- **React 18 + TypeScript**
- **Vite** (assembly)
- **Tailwind CSS** (stylization)
- **Web Speech API** (speech recognition)
- **Clipboard API + localStorage** (clipboard)

<img width="1286" height="597" alt="image" src="https://github.com/user-attachments/assets/16366c6c-ec57-4ae8-a875-177a96998f7a" />


## Architecture

All work with browser APIs is isolated from UI in custom hooks:
