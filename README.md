# 🚀 Flaex Companion (Chrome Extension)

**Flaex Companion** is your AI tool co-pilot. It follows you across the web to help you "vibe-check" AI tools, find better alternatives, and build your AI stack directly from your browser.

---

## ✨ Features

- **🔍 Smart Vibe-Check:** Automatically detects if you are on an AI tool website and shows a signature Flaex badge.
- **🔗 Direct Lookup:** One click on the badge takes you to the tool's ranking, reviews, and alternatives on [Flaex.ai](https://www.flaex.ai).
- **⚡ Quick Search:** Use the extension popup to search the entire Flaex directory without leaving your current tab.

---

## 🛠 Installation (Developer Mode)

Since we are in early beta, you can install the extension manually:

1.  **Clone this repository:**
    ```bash
    git clone https://github.com/Steven-U/flaex-chrome-extension.git
    ```
2.  **Open Chrome Extensions:**
    In your Chrome browser, go to `chrome://extensions/`.
3.  **Enable Developer Mode:**
    Toggle the **Developer mode** switch in the top right corner.
4.  **Load Unpacked:**
    Click the **Load unpacked** button and select the `flaex-chrome-extension` folder you just cloned.
5.  **Pin it:**
    Click the puzzle icon in your toolbar and pin **Flaex Companion** for quick access!

## 📦 Packaging for Publication

To package the extension into a `.zip` file for the Chrome Web Store:

1.  **Add Icons:** Ensure you have added the following icons to the `icons/` folder:
    - `icon-16.png` (16x16px)
    - `icon-48.png` (48x48px)
    - `icon-128.png` (128x128px)
2.  **Run Package Command:**
    ```bash
    npm run package
    ```
3.  **Find Zip:** Upload the generated `flaex-companion.zip` file to the [Chrome Web Store Developer Console](https://chrome.google.com/webstore/devconsole).

---

## 📖 How to Use

1.  **Navigate** to any AI tool (e.g., [replicate.com](https://replicate.com), [openai.com](https://openai.com)).
2.  Look for the **✨ [Tool Name] on Flaex** badge in the bottom right.
3.  **Click it** to see how the community ranks it.
4.  **Use the Popup** (click the extension icon) to quickly search for any other AI tool you have in mind.

---

## 🗺 Roadmap

- [ ] **Fit Score Integration:** See real-time quality scores directly in the badge.
- [ ] **Alternative Quick-View:** Hover over the badge to see the top 3 alternatives instantly.
- [ ] **Save to Stack:** One-click save to your personal Flaex AI Stack.
- [ ] **Price Tracker:** Get alerts for Flaex-exclusive discounts.

---

## 🤝 Contributing

We love feedback! Feel free to open an issue or submit a PR to help make the AI ecosystem more transparent.

[Visit Flaex.ai](https://www.flaex.ai)