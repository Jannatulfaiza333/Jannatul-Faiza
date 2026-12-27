/* ==========================================================================
   Talkzy — Real-Time Conversational Web App (Pure Vanilla ES Module JS)
   Powered by Firebase Auth & Cloud Firestore (CDN v11.4.0)
   Ready for GitHub Pages with zero build step.
   ========================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import { getAnalytics, isSupported as isAnalyticsSupported } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-analytics.js";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  limitToLast,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  deleteField,
  increment,
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";

/* --------------------------------------------------------------------------
   Firebase Configuration (Provided by user)
   -------------------------------------------------------------------------- */
const firebaseConfig = {
  apiKey: "AIzaSyDwTPLyWxrDAf-nU58MkWQdTWvJDF1-SGs",
  authDomain: "faiza-adcae.firebaseapp.com",
  projectId: "faiza-adcae",
  storageBucket: "faiza-adcae.firebasestorage.app",
  messagingSenderId: "585241639100",
  appId: "1:585241639100:web:47d7c8893203c6aaf378b9",
  measurementId: "G-EZ0ERN671R",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Initialize Analytics safely (ad-blockers or offline contexts won't crash the app)
isAnalyticsSupported()
  .then((supported) => {
    if (supported) {
      try {
        getAnalytics(app);
      } catch {
        // Ignore analytics initialization errors
      }
    }
  })
  .catch(() => {});

/* --------------------------------------------------------------------------
   Constants: Palette, Emojis & Reactions
   -------------------------------------------------------------------------- */
const AVATAR_COLORS = [
  "#0f766e",
  "#1d4ed8",
  "#0369a1",
  "#4338ca",
  "#9d174d",
  "#b45309",
  "#334155",
  "#15803d",
];

const PROFILE_EMOJIS = ["", "😊", "🌸", "🦋", "🎧", "🌙", "☕", "🎨", "📚", "✨"];
const GROUP_EMOJIS = ["💬", "🎉", "☕", "📚", "🎮", "🎵", "🌿", "🚀", "🏠", "💛"];
const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏", "🔥"];
const STATUS_PRESETS = ["Available", "Busy", "Studying", "At work", "Away"];

const EMOJI_DATA = [
  {
    id: "smileys",
    icon: "😊",
    label: "Smileys",
    items: [
      ["😀", "grinning happy"], ["😃", "smile happy"], ["😄", "laugh joy"], ["😁", "grin"],
      ["😅", "sweat laugh"], ["😂", "tears laugh funny lol"], ["🤣", "rofl laugh"], ["😊", "blush warm smile"],
      ["😇", "angel innocent"], ["🙂", "smile"], ["😉", "wink"], ["😍", "love heart eyes"],
      ["🥰", "hearts love cute"], ["😘", "kiss love"], ["😋", "yum food"], ["😎", "cool sunglasses"],
      ["🤩", "star excited"], ["🥳", "party celebrate"], ["😏", "smirk"], ["😌", "calm peaceful"],
      ["😴", "sleep tired"], ["🤔", "think hmm"], ["🤗", "hug"], ["🤭", "giggle oops"],
      ["🤫", "shh quiet"], ["🤐", "zip secret"], ["😮", "wow surprised"], ["😲", "shock"],
      ["😳", "flushed shy"], ["🥺", "please cute"], ["😢", "cry sad"], ["😭", "sob cry"],
      ["😤", "hmph frustrated"], ["😠", "angry mad"], ["🤯", "mind blown"], ["😱", "scream scared"],
      ["🤒", "sick"], ["🤤", "drool"], ["🙃", "upside down"], ["😬", "awkward"],
      ["🙄", "eye roll"], ["😔", "sad down"],
    ],
  },
  {
    id: "gestures",
    icon: "👋",
    label: "Gestures & Hearts",
    items: [
      ["👋", "wave hello hi bye"], ["🤚", "hand"], ["✋", "stop high five"], ["👌", "ok nice"],
      ["✌️", "peace victory"], ["🤞", "fingers crossed luck"], ["🤟", "love you"], ["🤙", "call me"],
      ["👍", "thumbs up yes good like"], ["👎", "thumbs down no"], ["👏", "clap applause"], ["🙌", "yay praise"],
      ["🤝", "handshake deal"], ["🙏", "pray please thanks namaste"], ["💪", "strong muscle"], ["🫶", "heart hands love"],
      ["❤️", "red heart love"], ["🧡", "orange heart"], ["💛", "yellow heart"], ["💚", "green heart"],
      ["💙", "blue heart"], ["💜", "purple heart"], ["🤍", "white heart"], ["🖤", "black heart"],
      ["💔", "broken heart"], ["💖", "sparkle heart"], ["💕", "two hearts"], ["💯", "hundred 100"],
      ["🔥", "fire lit hot"], ["✨", "sparkles magic"], ["⭐", "star"], ["🌟", "glow star"],
      ["💫", "dizzy star"], ["⚡", "lightning fast"], ["👀", "eyes look"],
    ],
  },
  {
    id: "celebrate",
    icon: "🎉",
    label: "Fun & Life",
    items: [
      ["🎉", "party confetti tada"], ["🎊", "confetti"], ["🎈", "balloon"], ["🎁", "gift present"],
      ["🎂", "cake birthday"], ["🕯️", "candle"], ["🏆", "trophy win"], ["🥇", "gold medal"],
      ["🎮", "game controller"], ["🎧", "music headphones"], ["🎵", "music note"], ["🎸", "guitar"],
      ["🎬", "movie film"], ["📷", "camera photo"], ["🎨", "art paint"], ["📚", "books study"],
      ["💻", "laptop work code"], ["📱", "phone mobile"], ["⏰", "alarm time"], ["✈️", "plane travel"],
      ["🚗", "car drive"], ["🏠", "home house"], ["🌙", "moon night"], ["☀️", "sun morning"],
      ["🌧️", "rain"], ["🌈", "rainbow"], ["🌸", "blossom flower"], ["🌹", "rose flower"],
      ["🦋", "butterfly"], ["🌿", "leaf plant"], ["🐱", "cat pet"], ["🐶", "dog pet"],
    ],
  },
  {
    id: "food",
    icon: "☕",
    label: "Food & Drink",
    items: [
      ["☕", "coffee tea chai"], ["🍵", "green tea"], ["🧋", "boba bubble tea"], ["🥤", "drink soda"],
      ["🍕", "pizza"], ["🍔", "burger"], ["🍟", "fries"], ["🌮", "taco"],
      ["🍜", "noodles ramen"], ["🍛", "curry rice"], ["🍚", "biryani rice"], ["🍲", "soup stew"],
      ["🥗", "salad"], ["🥪", "sandwich"], ["🍰", "cake slice"], ["🍩", "donut"],
      ["🍪", "cookie"], ["🍫", "chocolate"], ["🍦", "ice cream"], ["🍉", "watermelon"],
      ["🍓", "strawberry"], ["🥭", "mango"], ["🍋", "lemon"], ["🍎", "apple"],
    ],
  },
  {
    id: "symbols",
    icon: "✅",
    label: "Symbols",
    items: [
      ["✅", "check done yes"], ["❌", "cross no cancel"], ["❓", "question"], ["❗", "exclamation"],
      ["💬", "speech chat"], ["💭", "thought"], ["📌", "pin"], ["🔔", "bell notify"],
      ["🔒", "lock private"], ["🔑", "key"], ["💡", "idea bulb"], ["📝", "note write"],
      ["📅", "calendar date"], ["⏳", "hourglass wait"], ["➡️", "arrow right"], ["🔄", "refresh sync"],
    ],
  },
];

/* --------------------------------------------------------------------------
   App State
   -------------------------------------------------------------------------- */
const state = {
  authMode: "login",
  user: null,
  myProfile: null,
  activeTab: "chats", // chats | requests | people | groups | profile
  chatFilter: "all", // all | direct | group
  searchQuery: "",
  activeConvId: null,
  drawerOpen: false,
  usersMap: new Map(),
  requestsIn: [],
  requestsOut: [],
  conversations: [],
  messages: [],
  replyTo: null,
  activeEmojiCat: "smileys",
  emojiSearch: "",
  // Drafts for create group modal
  groupEmoji: "💬",
  groupColor: "#0f766e",
  groupSelectedUids: new Set(),
  // Draft for add member modal
  addMemberSelectedUids: new Set(),
  // Drafts for profile edit
  profileDraft: {
    avatarColor: "#0f766e",
    avatarEmoji: "",
    photoData: "",
  },
  // Nickname target
  nicknameTargetUid: null,
  // Reaction popover target
  reactionMsgId: null,
  // Confirm callback
  confirmCallback: null,
  // Firestore listeners
  unsubs: [],
  msgUnsub: null,
  firestoreError: "",
};

/* --------------------------------------------------------------------------
   DOM References
   -------------------------------------------------------------------------- */
const $ = (id) => document.getElementById(id);
const els = {
  bootScreen: $("boot-screen"),
  authView: $("auth-view"),
  authAlert: $("auth-alert"),
  authForm: $("auth-form"),
  signupFields: $("signup-fields"),
  authName: $("auth-name"),
  authUsername: $("auth-username"),
  authEmail: $("auth-email"),
  authPassword: $("auth-password"),
  authSubmitBtn: $("auth-submit-btn"),
  btnGoogleSignin: $("btn-google-signin"),
  btnForgotPassword: $("btn-forgot-password"),
  authThemeToggle: $("auth-theme-toggle"),

  appShell: $("app-shell"),
  requestsBadge: $("requests-badge"),
  themeToggle: $("theme-toggle"),
  railAvatarBtn: $("rail-avatar-btn"),

  sidebarTitle: $("sidebar-title"),
  btnNewGroupTop: $("btn-new-group-top"),
  sidebarSearchWrap: $("sidebar-search-wrap"),
  sidebarSearch: $("sidebar-search"),
  chatFilters: $("chat-filters"),
  firestoreWarning: $("firestore-warning"),
  sidebarContent: $("sidebar-content"),

  chatEmpty: $("chat-empty"),
  chatActive: $("chat-active"),
  emptyFindPeople: $("empty-find-people"),
  emptyNewGroup: $("empty-new-group"),
  btnMobileBack: $("btn-mobile-back"),
  chatHeaderProfile: $("chat-header-profile"),
  chatHeaderAvatar: $("chat-header-avatar"),
  chatHeaderTitle: $("chat-header-title"),
  chatHeaderSubtitle: $("chat-header-subtitle"),
  btnChatNickname: $("btn-chat-nickname"),
  btnChatBlock: $("btn-chat-block"),
  btnChatInfo: $("btn-chat-info"),

  messagesScroll: $("messages-scroll"),
  messagesList: $("messages-list"),
  replyBar: $("reply-bar"),
  replyBarLabel: $("reply-bar-label"),
  replyBarText: $("reply-bar-text"),
  btnCancelReply: $("btn-cancel-reply"),
  blockedBanner: $("blocked-banner"),
  blockedBannerText: $("blocked-banner-text"),
  btnBannerUnblock: $("btn-banner-unblock"),

  emojiPicker: $("emoji-picker"),
  emojiSearch: $("emoji-search"),
  emojiCategories: $("emoji-categories"),
  emojiGrid: $("emoji-grid"),
  chatComposer: $("chat-composer"),
  btnEmoji: $("btn-emoji"),
  messageInput: $("message-input"),
  btnSend: $("btn-send"),

  infoDrawer: $("info-drawer"),
  drawerTitle: $("drawer-title"),
  btnCloseDrawer: $("btn-close-drawer"),
  infoDrawerBody: $("info-drawer-body"),
  drawerBackdrop: $("drawer-backdrop"),

  reactionPopover: $("reaction-popover"),
  modalBackdrop: $("modal-backdrop"),
  modalGroup: $("modal-group"),
  createGroupForm: $("create-group-form"),
  groupPreviewAvatar: $("group-preview-avatar"),
  groupEmojiChoices: $("group-emoji-choices"),
  groupColorChoices: $("group-color-choices"),
  groupNameInput: $("group-name-input"),
  groupDescInput: $("group-desc-input"),
  groupMemberSearch: $("group-member-search"),
  groupSelectedCount: $("group-selected-count"),
  groupMemberList: $("group-member-list"),

  modalAddMember: $("modal-add-member"),
  addMemberSearch: $("add-member-search"),
  addMemberList: $("add-member-list"),
  btnConfirmAddMembers: $("btn-confirm-add-members"),

  modalNickname: $("modal-nickname"),
  nicknameForm: $("nickname-form"),
  nicknameTargetAvatar: $("nickname-target-avatar"),
  nicknameTargetName: $("nickname-target-name"),
  nicknameTargetSub: $("nickname-target-sub"),
  nicknameInput: $("nickname-input"),
  btnClearNickname: $("btn-clear-nickname"),

  modalConfirm: $("modal-confirm"),
  modalConfirmTitle: $("modal-confirm-title"),
  modalConfirmMessage: $("modal-confirm-message"),
  btnConfirmAction: $("btn-confirm-action"),

  toastContainer: $("toast-container"),
};

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeImageUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("data:image/") || trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return "";
}

function getInitials(name) {
  const parts = String(name || "?")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = `toast${isError ? " error" : ""}`;
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(6px)";
    toast.style.transition = "opacity 160ms ease, transform 160ms ease";
    setTimeout(() => toast.remove(), 180);
  }, 3000);
}

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts.seconds === "number") return ts.seconds * 1000;
  if (ts instanceof Date) return ts.getTime();
  if (typeof ts === "number") return ts;
  return 0;
}

function formatTime(ts) {
  const ms = toMillis(ts);
  if (!ms) return "";
  const d = new Date(ms);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatListTime(ts) {
  const ms = toMillis(ts);
  if (!ms) return "";
  const d = new Date(ms);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return formatTime(ts);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function formatDateDivider(ts) {
  const ms = toMillis(ts);
  if (!ms) return "";
  const d = new Date(ms);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function formatLastSeen(userDoc) {
  if (!userDoc) return "Offline";
  if (userDoc.isOnline) return "Online";
  const ms = toMillis(userDoc.lastSeen);
  if (!ms) return "Offline";
  const diffMin = Math.floor((Date.now() - ms) / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `Last seen ${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `Last seen ${diffHr}h ago`;
  return `Last seen ${formatListTime(ms)}`;
}

function isEmojiOnly(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed || trimmed.length > 16) return false;
  // Remove spaces and check if all remaining code points are emoji/variation/ZWJ
  const stripped = trimmed.replace(/\s+/g, "");
  try {
    const nonEmoji = stripped.replace(/\p{Extended_Pictographic}|\u200d|\ufe0f/gu, "");
    if (nonEmoji.length > 0) return false;
    const count = (stripped.match(/\p{Extended_Pictographic}/gu) || []).length;
    return count >= 1 && count <= 3;
  } catch {
    return false;
  }
}

function normalizeUsername(raw, fallbackEmail = "") {
  const cleaned = String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 24);
  if (cleaned) return cleaned;
  const emailPart = String(fallbackEmail || "user").split("@")[0];
  return emailPart.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 20) || "user";
}

function mapAuthError(err) {
  const code = err?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Incorrect email or password.";
  }
  if (code === "auth/email-already-in-use") return "An account with this email already exists.";
  if (code === "auth/weak-password") return "Password must be at least 6 characters.";
  if (code === "auth/invalid-email") return "Please enter a valid email address.";
  if (code === "auth/operation-not-allowed") {
    return "This sign-in method isn't enabled yet in Firebase Console → Authentication → Sign-in method.";
  }
  if (code === "auth/unauthorized-domain") {
    return "Add this domain in Firebase Console → Authentication → Settings → Authorized domains.";
  }
  if (code === "auth/popup-closed-by-user") return "Sign-in window was closed.";
  if (code === "auth/popup-blocked") return "Popup was blocked by your browser. Please allow popups and try again.";
  return err?.message || "Something went wrong. Please try again.";
}

function mapFirestoreError(err) {
  const code = err?.code || "";
  if (code === "permission-denied") {
    return "Firestore rules denied access. Paste the included firestore.rules into Firebase Console → Firestore Database → Rules.";
  }
  if (code === "failed-precondition" || code === "not-found") {
    return "Create your Firestore database in Firebase Console → Build → Firestore Database.";
  }
  if (code === "unavailable") {
    return "Cannot reach Firestore right now. Check your connection.";
  }
  return err?.message || "Database error occurred.";
}

/* --------------------------------------------------------------------------
   User / Friend / Block / Nickname Lookups
   -------------------------------------------------------------------------- */
function getNickname(uid) {
  return state.myProfile?.nicknames?.[uid] || "";
}

function getRealName(uid) {
  if (state.user && uid === state.user.uid) {
    return state.myProfile?.displayName || state.user.displayName || "You";
  }
  const u = state.usersMap.get(uid);
  return u?.displayName || "Unknown user";
}

function getDisplayName(uid) {
  if (state.user && uid === state.user.uid) {
    return state.myProfile?.displayName || state.user.displayName || "You";
  }
  const nick = getNickname(uid);
  if (nick) return nick;
  return getRealName(uid);
}

function getMyBlockedList() {
  return Array.isArray(state.myProfile?.blockedUsers) ? state.myProfile.blockedUsers : [];
}

function isBlockedByMe(uid) {
  return getMyBlockedList().includes(uid);
}

function hasBlockedMe(uid) {
  const u = state.usersMap.get(uid);
  if (Array.isArray(u?.blockedUsers) && state.user && u.blockedUsers.includes(state.user.uid)) {
    return true;
  }
  const dmId = state.user ? directConvId(state.user.uid, uid) : "";
  const conv = state.conversations.find((c) => c.id === dmId);
  return Array.isArray(conv?.blockedBy) && conv.blockedBy.includes(uid);
}

function directConvId(uidA, uidB) {
  return `dm_${[uidA, uidB].sort().join("_")}`;
}

function getOtherUid(conv) {
  if (!conv || conv.type !== "direct" || !state.user) return null;
  return (conv.participants || []).find((id) => id !== state.user.uid) || null;
}

function getFriendUids() {
  const set = new Set();
  if (!state.user) return set;
  for (const r of state.requestsIn) {
    if (r.status === "accepted") set.add(r.fromUid);
  }
  for (const r of state.requestsOut) {
    if (r.status === "accepted") set.add(r.toUid);
  }
  return set;
}

function getRequestRelation(otherUid) {
  // returns: { status: 'friend'|'incoming'|'outgoing'|'none', request: doc|null }
  for (const r of state.requestsIn) {
    if (r.fromUid === otherUid && r.status === "accepted") return { status: "friend", request: r };
  }
  for (const r of state.requestsOut) {
    if (r.toUid === otherUid && r.status === "accepted") return { status: "friend", request: r };
  }
  for (const r of state.requestsIn) {
    if (r.fromUid === otherUid && r.status === "pending") return { status: "incoming", request: r };
  }
  for (const r of state.requestsOut) {
    if (r.toUid === otherUid && r.status === "pending") return { status: "outgoing", request: r };
  }
  return { status: "none", request: null };
}

function getActiveConv() {
  return state.conversations.find((c) => c.id === state.activeConvId) || null;
}

function avatarHtml({ photoData, emoji, color, name, size = "md", showPresence = false, isOnline = false }) {
  const bg = color || "#0f766e";
  const safePhoto = safeImageUrl(photoData);
  let inner;
  if (safePhoto) {
    inner = `<img src="${escapeHtml(safePhoto)}" alt="${escapeHtml(name || "Avatar")}" referrerpolicy="no-referrer" />`;
  } else if (emoji) {
    inner = `<span class="avatar-emoji" aria-hidden="true">${escapeHtml(emoji)}</span>`;
  } else {
    inner = escapeHtml(getInitials(name));
  }
  const avatar = `<span class="avatar avatar-${size}" style="background:${escapeHtml(bg)}">${inner}</span>`;
  if (showPresence) {
    return `<span class="avatar-wrap">${avatar}${isOnline ? `<span class="presence-dot" title="Online"></span>` : ""}</span>`;
  }
  return avatar;
}

function userAvatarHtml(uid, size = "md", showPresence = false) {
  const u = state.user && uid === state.user.uid ? state.myProfile : state.usersMap.get(uid);
  const name = getRealName(uid);
  return avatarHtml({
    photoData: u?.photoData || u?.photoURL || "",
    emoji: u?.avatarEmoji || "",
    color: u?.avatarColor || "#0f766e",
    name,
    size,
    showPresence,
    isOnline: Boolean(u?.isOnline) && !(uid !== state.user?.uid && isBlockedByMe(uid)),
  });
}

function convAvatarHtml(conv, size = "md", showPresence = false) {
  if (conv.type === "group") {
    return avatarHtml({
      photoData: conv.photoData || "",
      emoji: conv.avatarEmoji || "💬",
      color: conv.avatarColor || "#0f766e",
      name: conv.name || "Group",
      size,
      showPresence: false,
    });
  }
  const otherUid = getOtherUid(conv);
  return userAvatarHtml(otherUid, size, showPresence);
}

function getConvTitle(conv) {
  if (!conv) return "";
  if (conv.type === "group") return conv.name || "Unnamed group";
  const otherUid = getOtherUid(conv);
  return otherUid ? getDisplayName(otherUid) : "Conversation";
}

/* --------------------------------------------------------------------------
   Theme Handling
   -------------------------------------------------------------------------- */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("talkzy-theme", theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current === "dark" ? "light" : "dark");
}

const savedTheme =
  localStorage.getItem("talkzy-theme") ||
  (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(savedTheme);

/* --------------------------------------------------------------------------
   Authentication Flow
   -------------------------------------------------------------------------- */
function setAuthMode(mode) {
  state.authMode = mode;
  document.querySelectorAll("[data-auth-mode]").forEach((btn) => {
    const active = btn.dataset.authMode === mode;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  els.signupFields.classList.toggle("hidden", mode !== "signup");
  els.authSubmitBtn.textContent = mode === "signup" ? "Create account" : "Sign in";
  els.btnForgotPassword.classList.toggle("hidden", mode === "signup");
  els.authPassword.setAttribute("autocomplete", mode === "signup" ? "new-password" : "current-password");
  hideAuthAlert();
}

function showAuthAlert(msg) {
  els.authAlert.textContent = msg;
  els.authAlert.classList.remove("hidden");
}

function hideAuthAlert() {
  els.authAlert.textContent = "";
  els.authAlert.classList.add("hidden");
}

async function ensureUserProfile(firebaseUser, extra = {}) {
  const ref = doc(db, "users", firebaseUser.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const displayName = (extra.displayName || firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User").trim().slice(0, 40);
    const username = normalizeUsername(extra.username, firebaseUser.email);
    const randomColor = AVATAR_COLORS[firebaseUser.uid.charCodeAt(0) % AVATAR_COLORS.length];
    const data = {
      uid: firebaseUser.uid,
      displayName,
      username,
      email: firebaseUser.email || "",
      bio: "",
      statusText: "Available",
      avatarColor: randomColor,
      avatarEmoji: "",
      photoData: safeImageUrl(firebaseUser.photoURL || ""),
      isOnline: true,
      lastSeen: serverTimestamp(),
      blockedUsers: [],
      nicknames: {},
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, data);
    return data;
  } else {
    await updateDoc(ref, {
      isOnline: true,
      lastSeen: serverTimestamp(),
    }).catch(() => {});
    return snap.data();
  }
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  hideAuthAlert();
  const email = els.authEmail.value.trim();
  const password = els.authPassword.value;
  if (!email || !password) {
    showAuthAlert("Please enter your email and password.");
    return;
  }

  els.authSubmitBtn.disabled = true;
  const origLabel = els.authSubmitBtn.textContent;
  els.authSubmitBtn.textContent = state.authMode === "signup" ? "Creating..." : "Signing in...";

  try {
    if (state.authMode === "signup") {
      const displayName = els.authName.value.trim();
      const username = els.authUsername.value.trim();
      if (!displayName) {
        showAuthAlert("Please enter your name.");
        return;
      }
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName }).catch(() => {});
      await ensureUserProfile(cred.user, { displayName, username });
      showToast("Welcome to Talkzy!");
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    els.authForm.reset();
  } catch (err) {
    showAuthAlert(mapAuthError(err));
  } finally {
    els.authSubmitBtn.disabled = false;
    els.authSubmitBtn.textContent = origLabel;
  }
}

async function handleGoogleSignIn() {
  hideAuthAlert();
  els.btnGoogleSignin.disabled = true;
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    await ensureUserProfile(cred.user);
  } catch (err) {
    showAuthAlert(mapAuthError(err));
  } finally {
    els.btnGoogleSignin.disabled = false;
  }
}

async function handleForgotPassword() {
  hideAuthAlert();
  const email = els.authEmail.value.trim();
  if (!email) {
    showAuthAlert("Enter your email address above, then click Forgot password.");
    els.authEmail.focus();
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    showToast("Password reset email sent. Check your inbox.");
  } catch (err) {
    showAuthAlert(mapAuthError(err));
  }
}

async function handleSignOut() {
  try {
    if (state.user) {
      await updateDoc(doc(db, "users", state.user.uid), {
        isOnline: false,
        lastSeen: serverTimestamp(),
      }).catch(() => {});
    }
    cleanupListeners();
    await signOut(auth);
  } catch (err) {
    showToast(err?.message || "Could not sign out.", true);
  }
}

/* --------------------------------------------------------------------------
   Firestore Listeners & Sync
   -------------------------------------------------------------------------- */
function cleanupListeners() {
  state.unsubs.forEach((u) => {
    try {
      u();
    } catch {}
  });
  state.unsubs = [];
  if (state.msgUnsub) {
    try {
      state.msgUnsub();
    } catch {}
    state.msgUnsub = null;
  }
  state.usersMap.clear();
  state.requestsIn = [];
  state.requestsOut = [];
  state.conversations = [];
  state.messages = [];
  state.activeConvId = null;
  state.replyTo = null;
  state.firestoreError = "";
  updateFirestoreWarning();
}

function setFirestoreError(err) {
  state.firestoreError = mapFirestoreError(err);
  updateFirestoreWarning();
}

function updateFirestoreWarning() {
  if (state.firestoreError) {
    els.firestoreWarning.textContent = state.firestoreError;
    els.firestoreWarning.classList.remove("hidden");
  } else {
    els.firestoreWarning.classList.add("hidden");
  }
}

function startListeners(uid) {
  cleanupListeners();

  // 1. Current User Profile
  state.unsubs.push(
    onSnapshot(
      doc(db, "users", uid),
      (snap) => {
        if (snap.exists()) {
          state.myProfile = snap.data();
          state.usersMap.set(uid, state.myProfile);
          renderRailAvatar();
          renderSidebar();
          renderChatHeader();
          renderMessages();
          if (state.drawerOpen) renderDrawer();
        }
      },
      (err) => setFirestoreError(err)
    )
  );

  // 2. Users Directory (bounded to 100)
  state.unsubs.push(
    onSnapshot(
      query(collection(db, "users"), limit(100)),
      (snap) => {
        state.firestoreError = "";
        updateFirestoreWarning();
        snap.docs.forEach((d) => {
          state.usersMap.set(d.id, d.data());
        });
        renderSidebar();
        renderChatHeader();
        if (state.drawerOpen) renderDrawer();
      },
      (err) => setFirestoreError(err)
    )
  );

  // 3. Incoming Friend Requests
  state.unsubs.push(
    onSnapshot(
      query(collection(db, "friendRequests"), where("toUid", "==", uid), limit(50)),
      (snap) => {
        state.requestsIn = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        updateRequestsBadge();
        if (state.activeTab === "requests" || state.activeTab === "people") renderSidebar();
        if (state.drawerOpen) renderDrawer();
      },
      (err) => setFirestoreError(err)
    )
  );

  // 4. Outgoing Friend Requests
  state.unsubs.push(
    onSnapshot(
      query(collection(db, "friendRequests"), where("fromUid", "==", uid), limit(50)),
      (snap) => {
        state.requestsOut = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (state.activeTab === "requests" || state.activeTab === "people") renderSidebar();
        if (state.drawerOpen) renderDrawer();
      },
      (err) => setFirestoreError(err)
    )
  );

  // 5. Conversations where I participate
  state.unsubs.push(
    onSnapshot(
      query(collection(db, "conversations"), where("participants", "array-contains", uid), limit(80)),
      (snap) => {
        state.conversations = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => toMillis(b.lastMessageAt || b.createdAt) - toMillis(a.lastMessageAt || a.createdAt));

        // If active conversation was removed/left, clear it
        if (state.activeConvId && !state.conversations.some((c) => c.id === state.activeConvId)) {
          closeActiveChat();
        }
        renderSidebar();
        renderChatHeader();
        renderComposerState();
        if (state.drawerOpen) renderDrawer();
      },
      (err) => setFirestoreError(err)
    )
  );
}

function subscribeMessages(convId) {
  if (state.msgUnsub) {
    state.msgUnsub();
    state.msgUnsub = null;
  }
  state.messages = [];
  renderMessages();

  const q = query(
    collection(db, "conversations", convId, "messages"),
    orderBy("createdAt", "asc"),
    limitToLast(120)
  );

  state.msgUnsub = onSnapshot(
    q,
    (snap) => {
      const wasNearBottom =
        els.messagesScroll.scrollHeight - els.messagesScroll.scrollTop - els.messagesScroll.clientHeight < 120;
      const isInitial = state.messages.length === 0;
      state.messages = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderMessages();
      if (isInitial || wasNearBottom) {
        requestAnimationFrame(() => {
          els.messagesScroll.scrollTop = els.messagesScroll.scrollHeight;
        });
      }
      // Reset unread count for me while viewing this conversation
      clearUnreadCount(convId);
    },
    (err) => setFirestoreError(err)
  );
}

function clearUnreadCount(convId) {
  if (!state.user) return;
  const conv = state.conversations.find((c) => c.id === convId);
  if (!conv || !conv.unreadCounts?.[state.user.uid]) return;
  updateDoc(doc(db, "conversations", convId), {
    [`unreadCounts.${state.user.uid}`]: 0,
  }).catch(() => {});
}

/* --------------------------------------------------------------------------
   Navigation & UI Shell Rendering
   -------------------------------------------------------------------------- */
function updateRequestsBadge() {
  const count = state.requestsIn.filter((r) => r.status === "pending").length;
  if (count > 0) {
    els.requestsBadge.textContent = String(count);
    els.requestsBadge.classList.remove("hidden");
  } else {
    els.requestsBadge.classList.add("hidden");
  }
}

function renderRailAvatar() {
  if (!state.user) return;
  els.railAvatarBtn.innerHTML = userAvatarHtml(state.user.uid, "sm", false);
}

function setActiveTab(tab) {
  state.activeTab = tab;
  state.searchQuery = "";
  els.sidebarSearch.value = "";
  document.querySelectorAll(".nav-item").forEach((el) => {
    el.classList.toggle("active", el.dataset.tab === tab);
  });

  const titles = {
    chats: "Chats",
    requests: "Requests",
    people: "People",
    groups: "Groups",
    profile: "Profile",
  };
  els.sidebarTitle.textContent = titles[tab] || "Talkzy";

  const showSearch = tab !== "profile" && tab !== "requests";
  els.sidebarSearchWrap.classList.toggle("hidden", !showSearch);
  if (tab === "people") els.sidebarSearch.placeholder = "Search name, @username or email...";
  else if (tab === "groups") els.sidebarSearch.placeholder = "Search groups...";
  else els.sidebarSearch.placeholder = "Search conversations...";

  els.chatFilters.classList.toggle("hidden", tab !== "chats");
  els.btnNewGroupTop.classList.toggle("hidden", tab === "profile" || tab === "requests");

  // Ensure mobile shows sidebar when switching tabs
  els.appShell.classList.remove("mobile-chat-open");

  renderSidebar();
}

function renderSidebar() {
  if (!state.user) return;
  switch (state.activeTab) {
    case "chats":
      renderChatsList();
      break;
    case "groups":
      renderGroupsList();
      break;
    case "requests":
      renderRequestsList();
      break;
    case "people":
      renderPeopleList();
      break;
    case "profile":
      renderProfileEditor();
      break;
  }
}

function renderChatsList() {
  const q = state.searchQuery.trim().toLowerCase();
  const list = state.conversations.filter((conv) => {
    if (state.chatFilter === "direct" && conv.type !== "direct") return false;
    if (state.chatFilter === "group" && conv.type !== "group") return false;
    if (!q) return true;
    const title = getConvTitle(conv).toLowerCase();
    const otherUid = getOtherUid(conv);
    const realName = otherUid ? getRealName(otherUid).toLowerCase() : "";
    const last = (conv.lastMessage || "").toLowerCase();
    return title.includes(q) || realName.includes(q) || last.includes(q);
  });

  if (list.length === 0) {
    els.sidebarContent.innerHTML = `
      <div class="sidebar-empty">
        <p>${q ? "No conversations match your search." : "No chats yet. Find people to start talking or create a group."}</p>
        ${
          q
            ? ""
            : `<button type="button" class="btn btn-primary btn-sm" data-goto="people">Find people</button>`
        }
      </div>
    `;
    bindSidebarEmptyActions();
    return;
  }

  els.sidebarContent.innerHTML = list
    .map((conv) => {
      const title = getConvTitle(conv);
      const active = conv.id === state.activeConvId;
      const unread = conv.unreadCounts?.[state.user.uid] || 0;
      const preview = conv.lastMessage || (conv.type === "group" ? "Group created" : "Start a conversation");
      const otherUid = getOtherUid(conv);
      const blocked = otherUid && isBlockedByMe(otherUid);
      return `
        <button type="button" class="list-row${active ? " active" : ""}" data-open-conv="${escapeHtml(conv.id)}">
          ${convAvatarHtml(conv, "md", conv.type === "direct")}
          <span class="row-main">
            <span class="row-top">
              <span class="row-title">${escapeHtml(title)}</span>
              <span class="row-time">${escapeHtml(formatListTime(conv.lastMessageAt || conv.createdAt))}</span>
            </span>
            <span class="row-bottom">
              <span class="row-preview">${blocked ? "Blocked" : escapeHtml(preview)}</span>
              ${unread > 0 && !active ? `<span class="unread-dot">${unread > 99 ? "99+" : unread}</span>` : ""}
            </span>
          </span>
        </button>
      `;
    })
    .join("");

  els.sidebarContent.querySelectorAll("[data-open-conv]").forEach((btn) => {
    btn.addEventListener("click", () => openConversation(btn.dataset.openConv));
  });
}

function renderGroupsList() {
  const q = state.searchQuery.trim().toLowerCase();
  const list = state.conversations.filter((c) => {
    if (c.type !== "group") return false;
    if (!q) return true;
    return (c.name || "").toLowerCase().includes(q) || (c.description || "").toLowerCase().includes(q);
  });

  if (list.length === 0) {
    els.sidebarContent.innerHTML = `
      <div class="sidebar-empty">
        <p>${q ? "No groups match your search." : "Create a group to chat with several friends in one place."}</p>
        <button type="button" class="btn btn-primary btn-sm" id="inline-create-group">Create group</button>
      </div>
    `;
    const btn = $("inline-create-group");
    if (btn) btn.addEventListener("click", openCreateGroupModal);
    return;
  }

  els.sidebarContent.innerHTML = list
    .map((conv) => {
      const count = (conv.participants || []).length;
      const active = conv.id === state.activeConvId;
      return `
        <button type="button" class="list-row${active ? " active" : ""}" data-open-conv="${escapeHtml(conv.id)}">
          ${convAvatarHtml(conv, "md", false)}
          <span class="row-main">
            <span class="row-top">
              <span class="row-title">${escapeHtml(conv.name || "Group")}</span>
              <span class="row-time">${escapeHtml(formatListTime(conv.lastMessageAt || conv.createdAt))}</span>
            </span>
            <span class="row-bottom">
              <span class="row-preview">${count} member${count === 1 ? "" : "s"}${conv.description ? ` · ${escapeHtml(conv.description)}` : ""}</span>
            </span>
          </span>
        </button>
      `;
    })
    .join("");

  els.sidebarContent.querySelectorAll("[data-open-conv]").forEach((btn) => {
    btn.addEventListener("click", () => openConversation(btn.dataset.openConv));
  });
}

function renderRequestsList() {
  const incoming = state.requestsIn.filter((r) => r.status === "pending");
  const outgoing = state.requestsOut.filter((r) => r.status === "pending");

  if (incoming.length === 0 && outgoing.length === 0) {
    els.sidebarContent.innerHTML = `
      <div class="sidebar-empty">
        <p>No pending friend requests right now.</p>
        <button type="button" class="btn btn-primary btn-sm" data-goto="people">Find people</button>
      </div>
    `;
    bindSidebarEmptyActions();
    return;
  }

  let html = "";
  if (incoming.length > 0) {
    html += `<div class="section-label">Incoming · ${incoming.length}</div>`;
    html += incoming
      .map((r) => {
        const u = state.usersMap.get(r.fromUid);
        const name = u?.displayName || r.fromName || "Someone";
        const sub = u?.username ? `@${u.username}` : "Sent you a friend request";
        return `
          <div class="list-row-static">
            ${userAvatarHtml(r.fromUid, "md", false)}
            <div class="row-main">
              <div class="row-title">${escapeHtml(name)}</div>
              <div class="row-meta">${escapeHtml(sub)}</div>
              <div class="row-actions">
                <button type="button" class="btn btn-primary btn-sm" data-accept-req="${escapeHtml(r.id)}" data-from-uid="${escapeHtml(r.fromUid)}">Accept</button>
                <button type="button" class="btn btn-outline btn-sm" data-decline-req="${escapeHtml(r.id)}">Decline</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  if (outgoing.length > 0) {
    html += `<div class="section-label">Sent · ${outgoing.length}</div>`;
    html += outgoing
      .map((r) => {
        const u = state.usersMap.get(r.toUid);
        const name = u?.displayName || r.toName || "User";
        return `
          <div class="list-row-static">
            ${userAvatarHtml(r.toUid, "md", false)}
            <div class="row-main">
              <div class="row-title">${escapeHtml(name)}</div>
              <div class="row-meta">Waiting for reply</div>
              <div class="row-actions">
                <button type="button" class="btn btn-outline btn-sm" data-cancel-req="${escapeHtml(r.id)}">Cancel</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  els.sidebarContent.innerHTML = html;

  els.sidebarContent.querySelectorAll("[data-accept-req]").forEach((btn) => {
    btn.addEventListener("click", () => acceptFriendRequest(btn.dataset.acceptReq, btn.dataset.fromUid));
  });
  els.sidebarContent.querySelectorAll("[data-decline-req]").forEach((btn) => {
    btn.addEventListener("click", () => declineFriendRequest(btn.dataset.declineReq));
  });
  els.sidebarContent.querySelectorAll("[data-cancel-req]").forEach((btn) => {
    btn.addEventListener("click", () => cancelFriendRequest(btn.dataset.cancelReq));
  });
}

function renderPeopleList() {
  const q = state.searchQuery.trim().toLowerCase();
  const allOthers = Array.from(state.usersMap.values())
    .filter((u) => u.uid && u.uid !== state.user.uid)
    .filter((u) => {
      if (!q) return true;
      const nick = getNickname(u.uid).toLowerCase();
      return (
        (u.displayName || "").toLowerCase().includes(q) ||
        (u.username || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        nick.includes(q)
      );
    })
    .sort((a, b) => getDisplayName(a.uid).localeCompare(getDisplayName(b.uid)));

  if (allOthers.length === 0) {
    els.sidebarContent.innerHTML = `
      <div class="sidebar-empty">
        <p>${q ? "No users found matching your search." : "No other users have joined yet. Share your link to invite friends."}</p>
      </div>
    `;
    return;
  }

  const friendUids = getFriendUids();
  const friends = allOthers.filter((u) => friendUids.has(u.uid));
  const others = allOthers.filter((u) => !friendUids.has(u.uid));

  const renderPersonRow = (u) => {
    const nick = getNickname(u.uid);
    const display = nick || u.displayName || "User";
    const subParts = [];
    if (nick) subParts.push(u.displayName || "");
    if (u.username) subParts.push(`@${u.username}`);
    if (u.statusText) subParts.push(u.statusText);
    const rel = getRequestRelation(u.uid);
    const blocked = isBlockedByMe(u.uid);

    let actions = "";
    if (blocked) {
      actions = `<button type="button" class="btn btn-outline btn-sm" data-unblock-uid="${escapeHtml(u.uid)}">Unblock</button>`;
    } else if (rel.status === "friend") {
      actions = `
        <button type="button" class="btn btn-primary btn-sm" data-dm-uid="${escapeHtml(u.uid)}">Message</button>
        <button type="button" class="btn btn-outline btn-sm" data-nick-uid="${escapeHtml(u.uid)}">Nickname</button>
      `;
    } else if (rel.status === "incoming") {
      actions = `
        <button type="button" class="btn btn-primary btn-sm" data-accept-req="${escapeHtml(rel.request.id)}" data-from-uid="${escapeHtml(u.uid)}">Accept</button>
        <button type="button" class="btn btn-outline btn-sm" data-decline-req="${escapeHtml(rel.request.id)}">Decline</button>
      `;
    } else if (rel.status === "outgoing") {
      actions = `
        <button type="button" class="btn btn-outline btn-sm" data-cancel-req="${escapeHtml(rel.request.id)}">Cancel request</button>
        <button type="button" class="btn btn-subtle btn-sm" data-dm-uid="${escapeHtml(u.uid)}">Message</button>
      `;
    } else {
      actions = `
        <button type="button" class="btn btn-primary btn-sm" data-add-friend="${escapeHtml(u.uid)}">Add friend</button>
        <button type="button" class="btn btn-outline btn-sm" data-dm-uid="${escapeHtml(u.uid)}">Message</button>
      `;
    }

    return `
      <div class="list-row-static">
        ${userAvatarHtml(u.uid, "md", true)}
        <div class="row-main">
          <div class="row-title">${escapeHtml(display)}</div>
          <div class="row-meta">${escapeHtml(subParts.filter(Boolean).join(" · ") || "Member")}</div>
          <div class="row-actions">${actions}</div>
        </div>
      </div>
    `;
  };

  let html = "";
  if (friends.length > 0) {
    html += `<div class="section-label">Friends · ${friends.length}</div>`;
    html += friends.map(renderPersonRow).join("");
  }
  if (others.length > 0) {
    html += `<div class="section-label">${friends.length > 0 ? "Discover" : "People"} · ${others.length}</div>`;
    html += others.map(renderPersonRow).join("");
  }

  els.sidebarContent.innerHTML = html;

  els.sidebarContent.querySelectorAll("[data-add-friend]").forEach((btn) => {
    btn.addEventListener("click", () => sendFriendRequest(btn.dataset.addFriend));
  });
  els.sidebarContent.querySelectorAll("[data-accept-req]").forEach((btn) => {
    btn.addEventListener("click", () => acceptFriendRequest(btn.dataset.acceptReq, btn.dataset.fromUid));
  });
  els.sidebarContent.querySelectorAll("[data-decline-req]").forEach((btn) => {
    btn.addEventListener("click", () => declineFriendRequest(btn.dataset.declineReq));
  });
  els.sidebarContent.querySelectorAll("[data-cancel-req]").forEach((btn) => {
    btn.addEventListener("click", () => cancelFriendRequest(btn.dataset.cancelReq));
  });
  els.sidebarContent.querySelectorAll("[data-dm-uid]").forEach((btn) => {
    btn.addEventListener("click", () => startDirectChat(btn.dataset.dmUid));
  });
  els.sidebarContent.querySelectorAll("[data-nick-uid]").forEach((btn) => {
    btn.addEventListener("click", () => openNicknameModal(btn.dataset.nickUid));
  });
  els.sidebarContent.querySelectorAll("[data-unblock-uid]").forEach((btn) => {
    btn.addEventListener("click", () => unblockUser(btn.dataset.unblockUid));
  });
}

function bindSidebarEmptyActions() {
  els.sidebarContent.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => setActiveTab(btn.dataset.goto));
  });
}

/* --------------------------------------------------------------------------
   Profile Customization Panel
   -------------------------------------------------------------------------- */
let profileDraftInitializedForUid = null;

function renderProfileEditor() {
  if (!state.user || !state.myProfile) {
    els.sidebarContent.innerHTML = `<div class="sidebar-empty"><p>Loading profile...</p></div>`;
    return;
  }

  if (profileDraftInitializedForUid !== state.user.uid) {
    state.profileDraft = {
      avatarColor: state.myProfile.avatarColor || "#0f766e",
      avatarEmoji: state.myProfile.avatarEmoji || "",
      photoData: state.myProfile.photoData || "",
    };
    profileDraftInitializedForUid = state.user.uid;
  }

  const p = state.myProfile;
  const d = state.profileDraft;
  const blocked = getMyBlockedList();
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  els.sidebarContent.innerHTML = `
    <div class="profile-panel">
      <div class="profile-avatar-editor">
        ${avatarHtml({
          photoData: d.photoData,
          emoji: d.avatarEmoji,
          color: d.avatarColor,
          name: p.displayName,
          size: "xl",
        })}
        <div class="profile-avatar-actions">
          <label class="btn btn-outline btn-sm file-btn">
            <span>Upload photo</span>
            <input type="file" id="profile-photo-input" accept="image/*" />
          </label>
          ${d.photoData ? `<button type="button" class="btn btn-subtle btn-sm" id="btn-remove-photo">Remove</button>` : ""}
        </div>

        <div class="profile-picker-group">
          <span class="field-hint">Avatar color</span>
          <div class="mini-swatch-row">
            ${AVATAR_COLORS.map(
              (c) =>
                `<button type="button" class="color-swatch${d.avatarColor === c ? " active" : ""}" style="background:${c}" data-prof-color="${c}" aria-label="Color ${c}"></button>`
            ).join("")}
          </div>
        </div>

        <div class="profile-picker-group">
          <span class="field-hint">Avatar emoji</span>
          <div class="mini-swatch-row">
            ${PROFILE_EMOJIS.map(
              (em) =>
                `<button type="button" class="emoji-swatch${d.avatarEmoji === em ? " active" : ""}" data-prof-emoji="${escapeHtml(em)}" aria-label="${em ? `Emoji ${em}` : "Initials"}">${em || "Ab"}</button>`
            ).join("")}
          </div>
        </div>
      </div>

      <form id="profile-form" class="profile-form">
        <div class="field">
          <label for="prof-name">Display name</label>
          <input id="prof-name" type="text" value="${escapeHtml(p.displayName || "")}" maxlength="40" required />
        </div>
        <div class="field">
          <label for="prof-username">Username</label>
          <input id="prof-username" type="text" value="${escapeHtml(p.username || "")}" maxlength="24" placeholder="yourname" />
        </div>
        <div class="field">
          <label for="prof-status">Status</label>
          <input id="prof-status" type="text" value="${escapeHtml(p.statusText || "")}" maxlength="40" placeholder="Available" />
          <div class="row-actions" style="margin-top:4px">
            ${STATUS_PRESETS.map(
              (s) => `<button type="button" class="btn btn-subtle btn-sm" data-status-preset="${s}">${s}</button>`
            ).join("")}
          </div>
        </div>
        <div class="field">
          <label for="prof-bio">Bio</label>
          <textarea id="prof-bio" rows="2" maxlength="160" placeholder="Say something about yourself...">${escapeHtml(p.bio || "")}</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block" id="btn-save-profile">Save profile</button>
      </form>

      <div class="profile-section">
        <h3>Appearance</h3>
        <button type="button" class="btn btn-outline btn-block" id="profile-theme-btn">
          Switch to ${isDark ? "light" : "dark"} mode
        </button>
      </div>

      <div class="profile-section">
        <h3>Blocked users · ${blocked.length}</h3>
        ${
          blocked.length === 0
            ? `<p class="field-hint" style="margin:0">You haven't blocked anyone.</p>`
            : blocked
                .map(
                  (uid) => `
                <div class="member-row">
                  ${userAvatarHtml(uid, "sm", false)}
                  <div class="member-row-info">
                    <div class="row-title">${escapeHtml(getRealName(uid))}</div>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm" data-unblock-uid="${escapeHtml(uid)}">Unblock</button>
                </div>`
                )
                .join("")
        }
      </div>

      <div class="profile-section">
        <button type="button" class="btn btn-danger-outline btn-block" id="btn-sign-out">Sign out</button>
      </div>
    </div>
  `;

  // Photo upload (compressed to small JPEG dataURL so it fits cleanly in Firestore without Storage setup)
  const fileInput = $("profile-photo-input");
  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      compressImageToDataUrl(file, 160, 0.78)
        .then((dataUrl) => {
          state.profileDraft.photoData = dataUrl;
          renderProfileEditor();
          showToast("Photo ready — click Save profile to apply.");
        })
        .catch(() => showToast("Could not process that image.", true));
    });
  }

  const removePhotoBtn = $("btn-remove-photo");
  if (removePhotoBtn) {
    removePhotoBtn.addEventListener("click", () => {
      state.profileDraft.photoData = "";
      renderProfileEditor();
    });
  }

  els.sidebarContent.querySelectorAll("[data-prof-color]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.profileDraft.avatarColor = btn.dataset.profColor;
      renderProfileEditor();
    });
  });

  els.sidebarContent.querySelectorAll("[data-prof-emoji]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.profileDraft.avatarEmoji = btn.dataset.profEmoji;
      state.profileDraft.photoData = "";
      renderProfileEditor();
    });
  });

  els.sidebarContent.querySelectorAll("[data-status-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const inp = $("prof-status");
      if (inp) inp.value = btn.dataset.statusPreset;
    });
  });

  $("profile-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const saveBtn = $("btn-save-profile");
    const displayName = $("prof-name").value.trim().slice(0, 40);
    const username = normalizeUsername($("prof-username").value.trim(), state.user.email);
    const statusText = $("prof-status").value.trim().slice(0, 40);
    const bio = $("prof-bio").value.trim().slice(0, 160);
    if (!displayName) {
      showToast("Display name cannot be empty.", true);
      return;
    }
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";
    try {
      await updateDoc(doc(db, "users", state.user.uid), {
        displayName,
        username,
        statusText,
        bio,
        avatarColor: state.profileDraft.avatarColor,
        avatarEmoji: state.profileDraft.avatarEmoji,
        photoData: state.profileDraft.photoData,
        updatedAt: serverTimestamp(),
      });
      await updateProfile(auth.currentUser, { displayName }).catch(() => {});
      showToast("Profile updated.");
    } catch (err) {
      showToast(mapFirestoreError(err), true);
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Save profile";
    }
  });

  $("profile-theme-btn").addEventListener("click", () => {
    toggleTheme();
    renderProfileEditor();
  });

  els.sidebarContent.querySelectorAll("[data-unblock-uid]").forEach((btn) => {
    btn.addEventListener("click", () => unblockUser(btn.dataset.unblockUid));
  });

  $("btn-sign-out").addEventListener("click", () => {
    openConfirmModal({
      title: "Sign out",
      message: "Sign out of Talkzy on this device?",
      confirmLabel: "Sign out",
      onConfirm: handleSignOut,
    });
  });
}

function compressImageToDataUrl(file, size = 160, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* --------------------------------------------------------------------------
   Friend Request Actions
   -------------------------------------------------------------------------- */
async function sendFriendRequest(toUid) {
  if (!state.user || !toUid || toUid === state.user.uid) return;
  if (isBlockedByMe(toUid) || hasBlockedMe(toUid)) {
    showToast("Cannot send friend request to this user.", true);
    return;
  }
  const rel = getRequestRelation(toUid);
  if (rel.status === "friend" || rel.status === "outgoing" || rel.status === "incoming") return;

  try {
    await addDoc(collection(db, "friendRequests"), {
      fromUid: state.user.uid,
      fromName: state.myProfile?.displayName || state.user.displayName || "User",
      toUid,
      toName: getRealName(toUid),
      status: "pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    showToast("Friend request sent.");
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

async function acceptFriendRequest(reqId, fromUid) {
  try {
    await updateDoc(doc(db, "friendRequests", reqId), {
      status: "accepted",
      updatedAt: serverTimestamp(),
    });
    showToast(`You and ${getDisplayName(fromUid)} are now friends.`);
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

async function declineFriendRequest(reqId) {
  try {
    await deleteDoc(doc(db, "friendRequests", reqId));
    showToast("Friend request declined.");
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

async function cancelFriendRequest(reqId) {
  try {
    await deleteDoc(doc(db, "friendRequests", reqId));
    showToast("Friend request cancelled.");
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

async function removeFriend(otherUid) {
  const rel = getRequestRelation(otherUid);
  if (!rel.request) return;
  openConfirmModal({
    title: "Remove friend",
    message: `Remove ${getDisplayName(otherUid)} from your friends list? Your chat history will stay.`,
    confirmLabel: "Remove",
    onConfirm: async () => {
      try {
        await deleteDoc(doc(db, "friendRequests", rel.request.id));
        showToast("Friend removed.");
        if (state.drawerOpen) renderDrawer();
      } catch (err) {
        showToast(mapFirestoreError(err), true);
      }
    },
  });
}

/* --------------------------------------------------------------------------
   Block / Unblock Actions
   -------------------------------------------------------------------------- */
function confirmBlockUser(targetUid) {
  const name = getDisplayName(targetUid);
  openConfirmModal({
    title: `Block ${name}?`,
    message: `${name} will no longer be able to send you messages or friend requests. You can unblock them anytime from Profile settings.`,
    confirmLabel: "Block user",
    onConfirm: () => blockUser(targetUid),
  });
}

async function blockUser(targetUid) {
  if (!state.user || !targetUid) return;
  try {
    await updateDoc(doc(db, "users", state.user.uid), {
      blockedUsers: arrayUnion(targetUid),
      updatedAt: serverTimestamp(),
    });
    const dmId = directConvId(state.user.uid, targetUid);
    const dmRef = doc(db, "conversations", dmId);
    const dmSnap = await getDoc(dmRef);
    if (dmSnap.exists()) {
      await updateDoc(dmRef, {
        blockedBy: arrayUnion(state.user.uid),
      }).catch(() => {});
    }
    showToast(`${getDisplayName(targetUid)} blocked.`);
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

async function unblockUser(targetUid) {
  if (!state.user || !targetUid) return;
  try {
    await updateDoc(doc(db, "users", state.user.uid), {
      blockedUsers: arrayRemove(targetUid),
      updatedAt: serverTimestamp(),
    });
    const dmId = directConvId(state.user.uid, targetUid);
    const dmRef = doc(db, "conversations", dmId);
    const dmSnap = await getDoc(dmRef);
    if (dmSnap.exists()) {
      await updateDoc(dmRef, {
        blockedBy: arrayRemove(state.user.uid),
      }).catch(() => {});
    }
    showToast(`${getDisplayName(targetUid)} unblocked.`);
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

/* --------------------------------------------------------------------------
   Nickname Modal
   -------------------------------------------------------------------------- */
function openNicknameModal(targetUid) {
  state.nicknameTargetUid = targetUid;
  const real = getRealName(targetUid);
  const currentNick = getNickname(targetUid);
  els.nicknameTargetAvatar.outerHTML = userAvatarHtml(targetUid, "md", false).replace(
    'class="avatar',
    'id="nickname-target-avatar" class="avatar'
  );
  // Refresh reference after outerHTML swap
  els.nicknameTargetAvatar = $("nickname-target-avatar");
  els.nicknameTargetName.textContent = real;
  els.nicknameTargetSub.textContent = currentNick
    ? `Currently shown as "${currentNick}". Only visible to you.`
    : "Only visible to you across chats and groups.";
  els.nicknameInput.value = currentNick;
  showModal(els.modalNickname);
  setTimeout(() => els.nicknameInput.focus(), 50);
}

async function saveNickname(targetUid, rawValue) {
  if (!state.user || !targetUid) return;
  const cleaned = String(rawValue || "").trim().slice(0, 32);
  try {
    await updateDoc(doc(db, "users", state.user.uid), {
      [`nicknames.${targetUid}`]: cleaned ? cleaned : deleteField(),
      updatedAt: serverTimestamp(),
    });
    closeAllModals();
    showToast(cleaned ? `Nickname set to "${cleaned}".` : "Nickname reset.");
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

/* --------------------------------------------------------------------------
   Direct & Group Conversations
   -------------------------------------------------------------------------- */
async function startDirectChat(otherUid) {
  if (!state.user || !otherUid || otherUid === state.user.uid) return;
  const id = directConvId(state.user.uid, otherUid);
  const existing = state.conversations.find((c) => c.id === id);
  if (existing) {
    openConversation(id);
    return;
  }

  try {
    const ref = doc(db, "conversations", id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        type: "direct",
        participants: [state.user.uid, otherUid].sort(),
        admins: [state.user.uid, otherUid].sort(),
        createdBy: state.user.uid,
        lastMessage: "",
        lastMessageSender: "",
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        unreadCounts: {
          [state.user.uid]: 0,
          [otherUid]: 0,
        },
        blockedBy: [],
      });
    }
    openConversation(id);
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

function openConversation(convId) {
  state.activeConvId = convId;
  state.replyTo = null;
  hideReplyBar();
  hideEmojiPicker();

  els.chatEmpty.classList.add("hidden");
  els.chatActive.classList.remove("hidden");
  els.appShell.classList.add("mobile-chat-open");

  renderSidebar();
  renderChatHeader();
  renderComposerState();
  subscribeMessages(convId);
  clearUnreadCount(convId);

  if (state.drawerOpen) renderDrawer();
  if (window.innerWidth > 768) {
    setTimeout(() => els.messageInput.focus(), 50);
  }
}

function closeActiveChat() {
  state.activeConvId = null;
  state.replyTo = null;
  if (state.msgUnsub) {
    state.msgUnsub();
    state.msgUnsub = null;
  }
  state.messages = [];
  els.chatActive.classList.add("hidden");
  els.chatEmpty.classList.remove("hidden");
  els.appShell.classList.remove("mobile-chat-open");
  closeDrawer();
  renderSidebar();
}

function renderChatHeader() {
  const conv = getActiveConv();
  if (!conv) return;

  const isGroup = conv.type === "group";
  els.chatHeaderAvatar.outerHTML = convAvatarHtml(conv, "md", !isGroup).replace(
    'class="avatar-wrap"',
    'id="chat-header-avatar" class="avatar-wrap"'
  );
  // If group, id wasn't on avatar-wrap, apply safely
  if (isGroup) {
    const newEl = els.chatHeaderProfile.firstElementChild;
    newEl.id = "chat-header-avatar";
  }
  els.chatHeaderAvatar = $("chat-header-avatar");

  const title = getConvTitle(conv);
  els.chatHeaderTitle.textContent = title;

  if (isGroup) {
    const n = (conv.participants || []).length;
    els.chatHeaderSubtitle.textContent = `${n} member${n === 1 ? "" : "s"}${conv.description ? ` · ${conv.description}` : ""}`;
    els.btnChatNickname.classList.add("hidden");
    els.btnChatBlock.classList.add("hidden");
  } else {
    const otherUid = getOtherUid(conv);
    const other = state.usersMap.get(otherUid);
    const nick = getNickname(otherUid);
    const blocked = isBlockedByMe(otherUid);
    const parts = [];
    if (nick && other?.displayName) parts.push(other.displayName);
    if (blocked) parts.push("Blocked");
    else if (hasBlockedMe(otherUid)) parts.push("Unavailable");
    else {
      parts.push(formatLastSeen(other));
      if (other?.statusText) parts.push(other.statusText);
    }
    els.chatHeaderSubtitle.textContent = parts.join(" · ");
    els.btnChatNickname.classList.remove("hidden");
    els.btnChatBlock.classList.remove("hidden");
    els.btnChatBlock.title = blocked ? "Unblock user" : "Block user";
    els.btnChatBlock.classList.toggle("active", blocked);
  }
}

function renderComposerState() {
  const conv = getActiveConv();
  if (!conv) return;
  if (conv.type === "direct") {
    const otherUid = getOtherUid(conv);
    const iBlocked = isBlockedByMe(otherUid);
    const theyBlocked = hasBlockedMe(otherUid);
    if (iBlocked || theyBlocked) {
      els.chatComposer.classList.add("hidden");
      els.blockedBanner.classList.remove("hidden");
      if (iBlocked) {
        els.blockedBannerText.textContent = `You blocked ${getDisplayName(otherUid)}. Unblock to send messages.`;
        els.btnBannerUnblock.classList.remove("hidden");
      } else {
        els.blockedBannerText.textContent = "You can't reply to this conversation right now.";
        els.btnBannerUnblock.classList.add("hidden");
      }
      return;
    }
  }
  els.chatComposer.classList.remove("hidden");
  els.blockedBanner.classList.add("hidden");
}

function renderMessages() {
  const conv = getActiveConv();
  if (!conv) return;

  if (state.messages.length === 0) {
    els.messagesList.innerHTML = `
      <div class="system-msg" style="margin:36px auto;">
        ${conv.type === "group" ? "Say hello to the group! Send a message or an emoji to get started." : `No messages yet. Say hello to ${escapeHtml(getConvTitle(conv))}.`}
      </div>
    `;
    return;
  }

  let html = "";
  let lastDate = "";
  const isGroup = conv.type === "group";

  for (const msg of state.messages) {
    const dateStr = formatDateDivider(msg.createdAt);
    if (dateStr && dateStr !== lastDate) {
      html += `<div class="date-divider">${escapeHtml(dateStr)}</div>`;
      lastDate = dateStr;
    }

    if (msg.type === "system") {
      html += `<div class="system-msg">${escapeHtml(msg.text)}</div>`;
      continue;
    }

    const isOut = state.user && msg.senderId === state.user.uid;
    const senderLabel = isOut ? "You" : getDisplayName(msg.senderId);
    const isDeleted = Boolean(msg.deleted);
    const emojiBig = !isDeleted && !msg.replyTo && isEmojiOnly(msg.text);

    const quoteHtml =
      msg.replyTo && !isDeleted
        ? `<div class="msg-quote"><strong>${escapeHtml(
            msg.replyTo.senderId === state.user.uid ? "You" : getDisplayName(msg.replyTo.senderId || "")
          )}</strong> ${escapeHtml(msg.replyTo.text)}</div>`
        : "";

    const reactionsMap = msg.reactions || {};
    const reactionEntries = Object.entries(reactionsMap).filter(([, arr]) => Array.isArray(arr) && arr.length > 0);
    const reactionsHtml = reactionEntries.length
      ? `<div class="msg-reactions">${reactionEntries
          .map(([emoji, arr]) => {
            const reacted = state.user && arr.includes(state.user.uid);
            return `<button type="button" class="reaction-btn${reacted ? " reacted" : ""}" data-toggle-react="${escapeHtml(msg.id)}" data-emoji="${escapeHtml(emoji)}" aria-label="${escapeHtml(emoji)} ${arr.length}">${escapeHtml(emoji)} <span>${arr.length}</span></button>`;
          })
          .join("")}</div>`
      : "";

    const toolsHtml = isDeleted
      ? ""
      : `
        <div class="msg-tools">
          <button type="button" class="msg-tool-btn" data-open-react="${escapeHtml(msg.id)}" title="React" aria-label="Add reaction">😊</button>
          <button type="button" class="msg-tool-btn" data-reply-msg="${escapeHtml(msg.id)}" title="Reply" aria-label="Reply">↩</button>
          ${isOut ? `<button type="button" class="msg-tool-btn" data-delete-msg="${escapeHtml(msg.id)}" title="Delete" aria-label="Delete message">×</button>` : ""}
        </div>
      `;

    html += `
      <div class="msg-row ${isOut ? "out" : "in"}">
        ${!isOut && isGroup ? userAvatarHtml(msg.senderId, "xs", false) : ""}
        <div class="msg-col">
          ${!isOut && isGroup ? `<span class="msg-sender">${escapeHtml(senderLabel)}</span>` : ""}
          <div class="msg-bubble-wrap">
            <div class="msg-bubble${emojiBig ? " emoji-only" : ""}${isDeleted ? " deleted" : ""}">${quoteHtml}${
      isDeleted ? "Message deleted" : escapeHtml(msg.text)
    }</div>
            ${toolsHtml}
          </div>
          ${reactionsHtml}
          <span class="msg-meta">${escapeHtml(formatTime(msg.createdAt) || "Sending...")}</span>
        </div>
      </div>
    `;
  }

  els.messagesList.innerHTML = html;

  els.messagesList.querySelectorAll("[data-open-react]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openReactionPopover(btn.dataset.openReact, btn);
    });
  });

  els.messagesList.querySelectorAll("[data-toggle-react]").forEach((btn) => {
    btn.addEventListener("click", () => toggleReaction(btn.dataset.toggleReact, btn.dataset.emoji));
  });

  els.messagesList.querySelectorAll("[data-reply-msg]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = state.messages.find((x) => x.id === btn.dataset.replyMsg);
      if (m) setReplyTarget(m);
    });
  });

  els.messagesList.querySelectorAll("[data-delete-msg]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openConfirmModal({
        title: "Delete message",
        message: "Delete this message for everyone in the conversation?",
        confirmLabel: "Delete",
        onConfirm: () => deleteMessage(btn.dataset.deleteMsg),
      });
    });
  });
}

async function sendMessage(e) {
  e.preventDefault();
  const conv = getActiveConv();
  if (!conv || !state.user) return;
  const text = els.messageInput.value.trim();
  if (!text) return;

  if (conv.type === "direct") {
    const otherUid = getOtherUid(conv);
    if (isBlockedByMe(otherUid) || hasBlockedMe(otherUid)) {
      showToast("Messaging is blocked for this conversation.", true);
      return;
    }
  }

  els.messageInput.value = "";
  autoGrowTextarea();
  hideEmojiPicker();

  const replyPayload = state.replyTo
    ? {
        id: state.replyTo.id,
        senderId: state.replyTo.senderId,
        text: String(state.replyTo.text || "").slice(0, 120),
      }
    : null;
  state.replyTo = null;
  hideReplyBar();

  try {
    await addDoc(collection(db, "conversations", conv.id, "messages"), {
      senderId: state.user.uid,
      senderName: state.myProfile?.displayName || state.user.displayName || "User",
      text: text.slice(0, 2000),
      replyTo: replyPayload,
      reactions: {},
      type: "text",
      deleted: false,
      createdAt: serverTimestamp(),
    });

    const convUpdate = {
      lastMessage: text.slice(0, 100),
      lastMessageSender: state.user.uid,
      lastMessageAt: serverTimestamp(),
    };
    for (const pUid of conv.participants || []) {
      if (pUid !== state.user.uid) {
        convUpdate[`unreadCounts.${pUid}`] = increment(1);
      }
    }
    await updateDoc(doc(db, "conversations", conv.id), convUpdate);
    requestAnimationFrame(() => {
      els.messagesScroll.scrollTop = els.messagesScroll.scrollHeight;
    });
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

async function deleteMessage(msgId) {
  const conv = getActiveConv();
  if (!conv) return;
  try {
    await updateDoc(doc(db, "conversations", conv.id, "messages", msgId), {
      deleted: true,
      text: "",
      replyTo: null,
      reactions: {},
    });
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

function setReplyTarget(msg) {
  state.replyTo = msg;
  const sender = msg.senderId === state.user.uid ? "yourself" : getDisplayName(msg.senderId);
  els.replyBarLabel.textContent = `Replying to ${sender}`;
  els.replyBarText.textContent = msg.text;
  els.replyBar.classList.remove("hidden");
  els.messageInput.focus();
}

function hideReplyBar() {
  els.replyBar.classList.add("hidden");
}

/* --------------------------------------------------------------------------
   Reactions Popover
   -------------------------------------------------------------------------- */
function openReactionPopover(msgId, anchorEl) {
  state.reactionMsgId = msgId;
  els.reactionPopover.innerHTML = QUICK_REACTIONS.map(
    (em) => `<button type="button" class="reaction-choice" data-pick-react="${em}" aria-label="React with ${em}">${em}</button>`
  ).join("");
  els.reactionPopover.classList.remove("hidden");

  const rect = anchorEl.getBoundingClientRect();
  const popW = els.reactionPopover.offsetWidth || 260;
  const popH = els.reactionPopover.offsetHeight || 48;
  const left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left + rect.width / 2 - popW / 2));
  const top = rect.top > popH + 16 ? rect.top - popH - 8 : rect.bottom + 8;
  els.reactionPopover.style.left = `${left}px`;
  els.reactionPopover.style.top = `${top}px`;

  els.reactionPopover.querySelectorAll("[data-pick-react]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleReaction(msgId, btn.dataset.pickReact);
      closeReactionPopover();
    });
  });
}

function closeReactionPopover() {
  state.reactionMsgId = null;
  els.reactionPopover.classList.add("hidden");
}

async function toggleReaction(msgId, emoji) {
  const conv = getActiveConv();
  if (!conv || !state.user) return;
  const msg = state.messages.find((m) => m.id === msgId);
  if (!msg) return;
  const existing = Array.isArray(msg.reactions?.[emoji]) ? msg.reactions[emoji] : [];
  const hasReacted = existing.includes(state.user.uid);
  try {
    await updateDoc(doc(db, "conversations", conv.id, "messages", msgId), {
      [`reactions.${emoji}`]: hasReacted ? arrayRemove(state.user.uid) : arrayUnion(state.user.uid),
    });
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

/* --------------------------------------------------------------------------
   Emoji Picker
   -------------------------------------------------------------------------- */
function renderEmojiPicker() {
  els.emojiCategories.innerHTML = EMOJI_DATA.map(
    (cat) =>
      `<button type="button" class="emoji-cat-btn${cat.id === state.activeEmojiCat && !state.emojiSearch ? " active" : ""}" data-emoji-cat="${cat.id}" title="${cat.label}" aria-label="${cat.label}">${cat.icon}</button>`
  ).join("");

  els.emojiCategories.querySelectorAll("[data-emoji-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeEmojiCat = btn.dataset.emojiCat;
      state.emojiSearch = "";
      els.emojiSearch.value = "";
      renderEmojiPicker();
    });
  });

  const q = state.emojiSearch.trim().toLowerCase();
  let items;
  if (q) {
    items = EMOJI_DATA.flatMap((c) => c.items).filter(([, kw]) => kw.toLowerCase().includes(q));
  } else {
    const cat = EMOJI_DATA.find((c) => c.id === state.activeEmojiCat) || EMOJI_DATA[0];
    items = cat.items;
  }

  if (items.length === 0) {
    els.emojiGrid.innerHTML = `<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--ink-muted);font-size:13px;">No emojis found</div>`;
    return;
  }

  els.emojiGrid.innerHTML = items
    .map(
      ([em, kw]) =>
        `<button type="button" class="emoji-cell" data-insert-emoji="${escapeHtml(em)}" title="${escapeHtml(kw)}">${em}</button>`
    )
    .join("");

  els.emojiGrid.querySelectorAll("[data-insert-emoji]").forEach((btn) => {
    btn.addEventListener("click", () => insertEmoji(btn.dataset.insertEmoji));
  });
}

function insertEmoji(emoji) {
  const input = els.messageInput;
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  input.value = input.value.slice(0, start) + emoji + input.value.slice(end);
  input.focus();
  const pos = start + emoji.length;
  input.setSelectionRange(pos, pos);
  autoGrowTextarea();
}

function toggleEmojiPicker() {
  const isHidden = els.emojiPicker.classList.contains("hidden");
  if (isHidden) {
    renderEmojiPicker();
    els.emojiPicker.classList.remove("hidden");
    els.btnEmoji.setAttribute("aria-expanded", "true");
    els.btnEmoji.classList.add("active");
  } else {
    hideEmojiPicker();
  }
}

function hideEmojiPicker() {
  els.emojiPicker.classList.add("hidden");
  els.btnEmoji.setAttribute("aria-expanded", "false");
  els.btnEmoji.classList.remove("active");
}

function autoGrowTextarea() {
  const el = els.messageInput;
  el.style.height = "auto";
  el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
}

/* --------------------------------------------------------------------------
   Right Info Drawer (Direct & Group Management)
   -------------------------------------------------------------------------- */
function toggleDrawer() {
  if (state.drawerOpen) closeDrawer();
  else openDrawer();
}

function openDrawer() {
  if (!getActiveConv()) return;
  state.drawerOpen = true;
  els.infoDrawer.classList.remove("hidden");
  els.btnChatInfo.classList.add("active");
  if (window.innerWidth <= 1120) {
    els.drawerBackdrop.classList.remove("hidden");
  }
  renderDrawer();
}

function closeDrawer() {
  state.drawerOpen = false;
  els.infoDrawer.classList.add("hidden");
  els.drawerBackdrop.classList.add("hidden");
  els.btnChatInfo.classList.remove("active");
}

function renderDrawer() {
  const conv = getActiveConv();
  if (!conv) return;

  if (conv.type === "direct") {
    const otherUid = getOtherUid(conv);
    const other = state.usersMap.get(otherUid);
    const real = getRealName(otherUid);
    const nick = getNickname(otherUid);
    const blocked = isBlockedByMe(otherUid);
    const rel = getRequestRelation(otherUid);
    const mutualGroups = state.conversations.filter(
      (c) => c.type === "group" && (c.participants || []).includes(otherUid)
    );

    els.drawerTitle.textContent = "Contact info";
    els.infoDrawerBody.innerHTML = `
      <div class="drawer-hero">
        ${userAvatarHtml(otherUid, "xl", !blocked)}
        <h4 class="drawer-name">${escapeHtml(nick || real)}</h4>
        <p class="drawer-sub">${escapeHtml(
          [nick ? real : "", other?.username ? `@${other.username}` : "", blocked ? "Blocked" : formatLastSeen(other)]
            .filter(Boolean)
            .join(" · ")
        )}</p>
        ${other?.bio ? `<p class="drawer-bio">${escapeHtml(other.bio)}</p>` : ""}
      </div>

      <div class="drawer-section">
        <h4>Personal nickname</h4>
        <form id="drawer-nick-form" style="display:flex;gap:8px;">
          <input id="drawer-nick-input" type="text" value="${escapeHtml(nick)}" placeholder="Give a nickname..." maxlength="32" style="min-height:36px;font-size:13.5px;" />
          <button type="submit" class="btn btn-primary btn-sm">Save</button>
        </form>
        <span class="field-hint">Only you see this nickname.</span>
      </div>

      ${
        mutualGroups.length > 0
          ? `
        <div class="drawer-section">
          <h4>Groups in common · ${mutualGroups.length}</h4>
          ${mutualGroups
            .map(
              (g) => `
              <button type="button" class="list-row" style="padding:6px 4px" data-open-conv="${escapeHtml(g.id)}">
                ${convAvatarHtml(g, "sm", false)}
                <span class="row-title">${escapeHtml(g.name || "Group")}</span>
              </button>`
            )
            .join("")}
        </div>`
          : ""
      }

      <div class="drawer-section">
        <h4>Actions</h4>
        <div class="drawer-actions">
          ${
            rel.status === "friend"
              ? `<button type="button" class="btn btn-outline btn-block" id="drawer-remove-friend">Remove friend</button>`
              : rel.status === "none" && !blocked
                ? `<button type="button" class="btn btn-outline btn-block" id="drawer-add-friend">Add friend</button>`
                : ""
          }
          <button type="button" class="btn ${blocked ? "btn-outline" : "btn-danger-outline"} btn-block" id="drawer-toggle-block">
            ${blocked ? "Unblock user" : "Block user"}
          </button>
        </div>
      </div>
    `;

    $("drawer-nick-form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveNickname(otherUid, $("drawer-nick-input").value);
    });
    const rmBtn = $("drawer-remove-friend");
    if (rmBtn) rmBtn.addEventListener("click", () => removeFriend(otherUid));
    const addBtn = $("drawer-add-friend");
    if (addBtn) addBtn.addEventListener("click", () => sendFriendRequest(otherUid));
    $("drawer-toggle-block").addEventListener("click", () => {
      if (blocked) unblockUser(otherUid);
      else confirmBlockUser(otherUid);
    });
    els.infoDrawerBody.querySelectorAll("[data-open-conv]").forEach((b) => {
      b.addEventListener("click", () => openConversation(b.dataset.openConv));
    });
    return;
  }

  // Group Drawer
  const isAdmin = Array.isArray(conv.admins) && conv.admins.includes(state.user.uid);
  const isCreator = conv.createdBy === state.user.uid;
  const members = conv.participants || [];

  els.drawerTitle.textContent = "Group info";
  els.infoDrawerBody.innerHTML = `
    <div class="drawer-hero">
      ${convAvatarHtml(conv, "xl", false)}
      <h4 class="drawer-name">${escapeHtml(conv.name || "Group")}</h4>
      <p class="drawer-sub">${members.length} member${members.length === 1 ? "" : "s"}</p>
      ${conv.description ? `<p class="drawer-bio">${escapeHtml(conv.description)}</p>` : ""}
    </div>

    <div class="drawer-section">
      <h4>Edit group</h4>
      <form id="drawer-group-edit" style="display:flex;flex-direction:column;gap:8px;">
        <input id="edit-group-name" type="text" value="${escapeHtml(conv.name || "")}" maxlength="50" placeholder="Group name" required style="min-height:36px;font-size:13.5px;" />
        <input id="edit-group-desc" type="text" value="${escapeHtml(conv.description || "")}" maxlength="140" placeholder="Description" style="min-height:36px;font-size:13.5px;" />
        <button type="submit" class="btn btn-outline btn-sm">Update group</button>
      </form>
    </div>

    <div class="drawer-section">
      <div class="label-row">
        <h4>Members · ${members.length}</h4>
        <button type="button" class="link-btn" id="drawer-add-member">Add member</button>
      </div>
      ${members
        .map((mUid) => {
          const isMe = mUid === state.user.uid;
          const memberIsAdmin = (conv.admins || []).includes(mUid);
          return `
            <div class="member-row">
              ${userAvatarHtml(mUid, "sm", false)}
              <div class="member-row-info">
                <div class="row-title">${escapeHtml(isMe ? "You" : getDisplayName(mUid))}</div>
                <div class="row-meta">${memberIsAdmin ? "Admin" : "Member"}${!isMe && getNickname(mUid) ? ` · ${escapeHtml(getRealName(mUid))}` : ""}</div>
              </div>
              ${!isMe ? `<button type="button" class="icon-btn icon-btn-sm" data-nick-uid="${escapeHtml(mUid)}" title="Set nickname" aria-label="Set nickname">✎</button>` : ""}
              ${!isMe && isAdmin ? `<button type="button" class="icon-btn icon-btn-sm icon-btn-danger" data-kick-uid="${escapeHtml(mUid)}" title="Remove member" aria-label="Remove member">×</button>` : ""}
            </div>
          `;
        })
        .join("")}
    </div>

    <div class="drawer-section">
      <div class="drawer-actions">
        <button type="button" class="btn btn-outline btn-block" id="drawer-leave-group">Leave group</button>
        ${isCreator ? `<button type="button" class="btn btn-danger-outline btn-block" id="drawer-delete-group">Delete group</button>` : ""}
      </div>
    </div>
  `;

  $("drawer-group-edit").addEventListener("submit", async (e) => {
    e.preventDefault();
    const newName = $("edit-group-name").value.trim().slice(0, 50);
    const newDesc = $("edit-group-desc").value.trim().slice(0, 140);
    if (!newName) return;
    try {
      await updateDoc(doc(db, "conversations", conv.id), {
        name: newName,
        description: newDesc,
      });
      showToast("Group updated.");
    } catch (err) {
      showToast(mapFirestoreError(err), true);
    }
  });

  $("drawer-add-member").addEventListener("click", openAddMemberModal);

  els.infoDrawerBody.querySelectorAll("[data-nick-uid]").forEach((btn) => {
    btn.addEventListener("click", () => openNicknameModal(btn.dataset.nickUid));
  });

  els.infoDrawerBody.querySelectorAll("[data-kick-uid]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const uid = btn.dataset.kickUid;
      openConfirmModal({
        title: "Remove member",
        message: `Remove ${getDisplayName(uid)} from ${conv.name}?`,
        confirmLabel: "Remove",
        onConfirm: async () => {
          try {
            await updateDoc(doc(db, "conversations", conv.id), {
              participants: arrayRemove(uid),
              admins: arrayRemove(uid),
            });
            await addSystemMessage(conv.id, `${getRealName(uid)} was removed from the group.`);
            showToast("Member removed.");
          } catch (err) {
            showToast(mapFirestoreError(err), true);
          }
        },
      });
    });
  });

  $("drawer-leave-group").addEventListener("click", () => {
    openConfirmModal({
      title: "Leave group",
      message: `Leave "${conv.name}"? You won't receive new messages from this group.`,
      confirmLabel: "Leave group",
      onConfirm: async () => {
        try {
          await addSystemMessage(conv.id, `${state.myProfile?.displayName || "Someone"} left the group.`);
          await updateDoc(doc(db, "conversations", conv.id), {
            participants: arrayRemove(state.user.uid),
            admins: arrayRemove(state.user.uid),
          });
          closeActiveChat();
          showToast("Left group.");
        } catch (err) {
          showToast(mapFirestoreError(err), true);
        }
      },
    });
  });

  const delBtn = $("drawer-delete-group");
  if (delBtn) {
    delBtn.addEventListener("click", () => {
      openConfirmModal({
        title: "Delete group",
        message: `Permanently delete "${conv.name}" for all members?`,
        confirmLabel: "Delete group",
        onConfirm: async () => {
          try {
            await deleteDoc(doc(db, "conversations", conv.id));
            closeActiveChat();
            showToast("Group deleted.");
          } catch (err) {
            showToast(mapFirestoreError(err), true);
          }
        },
      });
    });
  }
}

async function addSystemMessage(convId, text) {
  await addDoc(collection(db, "conversations", convId, "messages"), {
    type: "system",
    senderId: state.user?.uid || "system",
    text,
    createdAt: serverTimestamp(),
  }).catch(() => {});
}

/* --------------------------------------------------------------------------
   Create Group & Add Member Modals
   -------------------------------------------------------------------------- */
function openCreateGroupModal() {
  state.groupEmoji = "💬";
  state.groupColor = AVATAR_COLORS[0];
  state.groupSelectedUids.clear();
  els.groupNameInput.value = "";
  els.groupDescInput.value = "";
  els.groupMemberSearch.value = "";
  renderGroupModalPickers();
  renderGroupMemberChecklist();
  showModal(els.modalGroup);
  setTimeout(() => els.groupNameInput.focus(), 50);
}

function renderGroupModalPickers() {
  els.groupPreviewAvatar.style.background = state.groupColor;
  els.groupPreviewAvatar.innerHTML = `<span class="avatar-emoji">${state.groupEmoji}</span>`;

  els.groupEmojiChoices.innerHTML = GROUP_EMOJIS.map(
    (em) =>
      `<button type="button" class="emoji-swatch${state.groupEmoji === em ? " active" : ""}" data-grp-emoji="${em}">${em}</button>`
  ).join("");
  els.groupColorChoices.innerHTML = AVATAR_COLORS.map(
    (c) =>
      `<button type="button" class="color-swatch${state.groupColor === c ? " active" : ""}" style="background:${c}" data-grp-color="${c}"></button>`
  ).join("");

  els.groupEmojiChoices.querySelectorAll("[data-grp-emoji]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.groupEmoji = btn.dataset.grpEmoji;
      renderGroupModalPickers();
    });
  });
  els.groupColorChoices.querySelectorAll("[data-grp-color]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.groupColor = btn.dataset.grpColor;
      renderGroupModalPickers();
    });
  });
}

function renderGroupMemberChecklist() {
  const q = els.groupMemberSearch.value.trim().toLowerCase();
  const friendUids = getFriendUids();
  const candidates = Array.from(state.usersMap.values())
    .filter((u) => u.uid && u.uid !== state.user.uid && !isBlockedByMe(u.uid))
    .filter((u) => {
      if (!q) return true;
      return (
        getDisplayName(u.uid).toLowerCase().includes(q) ||
        (u.displayName || "").toLowerCase().includes(q) ||
        (u.username || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const af = friendUids.has(a.uid) ? 0 : 1;
      const bf = friendUids.has(b.uid) ? 0 : 1;
      return af - bf || getDisplayName(a.uid).localeCompare(getDisplayName(b.uid));
    });

  els.groupSelectedCount.textContent = `${state.groupSelectedUids.size} selected`;

  if (candidates.length === 0) {
    els.groupMemberList.innerHTML = `<div style="padding:16px;text-align:center;color:var(--ink-muted);font-size:13px;">No matching people found. You can still create the group and add members later.</div>`;
    return;
  }

  els.groupMemberList.innerHTML = candidates
    .map((u) => {
      const checked = state.groupSelectedUids.has(u.uid);
      const isFriend = friendUids.has(u.uid);
      return `
        <label class="check-item">
          <input type="checkbox" value="${escapeHtml(u.uid)}" ${checked ? "checked" : ""} />
          ${userAvatarHtml(u.uid, "sm", false)}
          <span class="row-main">
            <span class="row-title" style="display:block">${escapeHtml(getDisplayName(u.uid))}</span>
            <span class="row-meta">${isFriend ? "Friend" : "Member"}${u.username ? ` · @${escapeHtml(u.username)}` : ""}</span>
          </span>
        </label>
      `;
    })
    .join("");

  els.groupMemberList.querySelectorAll("input[type='checkbox']").forEach((cb) => {
    cb.addEventListener("change", () => {
      if (cb.checked) state.groupSelectedUids.add(cb.value);
      else state.groupSelectedUids.delete(cb.value);
      els.groupSelectedCount.textContent = `${state.groupSelectedUids.size} selected`;
    });
  });
}

async function handleCreateGroup(e) {
  e.preventDefault();
  const name = els.groupNameInput.value.trim().slice(0, 50);
  const description = els.groupDescInput.value.trim().slice(0, 140);
  if (!name) {
    showToast("Please enter a group name.", true);
    return;
  }

  const participants = Array.from(new Set([state.user.uid, ...state.groupSelectedUids]));
  const unreadCounts = {};
  participants.forEach((p) => (unreadCounts[p] = 0));

  const submitBtn = $("btn-submit-group");
  submitBtn.disabled = true;
  submitBtn.textContent = "Creating...";

  try {
    const ref = await addDoc(collection(db, "conversations"), {
      type: "group",
      name,
      description,
      avatarEmoji: state.groupEmoji,
      avatarColor: state.groupColor,
      participants,
      admins: [state.user.uid],
      createdBy: state.user.uid,
      lastMessage: `${state.myProfile?.displayName || "Someone"} created the group`,
      lastMessageSender: state.user.uid,
      lastMessageAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      unreadCounts,
    });
    await addSystemMessage(ref.id, `${state.myProfile?.displayName || "Someone"} created "${name}"`);
    closeAllModals();
    showToast(`Group "${name}" created.`);
    openConversation(ref.id);
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Create group";
  }
}

function openAddMemberModal() {
  const conv = getActiveConv();
  if (!conv || conv.type !== "group") return;
  state.addMemberSelectedUids.clear();
  els.addMemberSearch.value = "";
  renderAddMemberChecklist();
  showModal(els.modalAddMember);
}

function renderAddMemberChecklist() {
  const conv = getActiveConv();
  if (!conv) return;
  const q = els.addMemberSearch.value.trim().toLowerCase();
  const current = new Set(conv.participants || []);
  const candidates = Array.from(state.usersMap.values())
    .filter((u) => u.uid && !current.has(u.uid) && !isBlockedByMe(u.uid))
    .filter((u) => {
      if (!q) return true;
      return getDisplayName(u.uid).toLowerCase().includes(q) || (u.username || "").toLowerCase().includes(q);
    });

  if (candidates.length === 0) {
    els.addMemberList.innerHTML = `<div style="padding:16px;text-align:center;color:var(--ink-muted);font-size:13px;">Everyone available is already in this group.</div>`;
    return;
  }

  els.addMemberList.innerHTML = candidates
    .map(
      (u) => `
      <label class="check-item">
        <input type="checkbox" value="${escapeHtml(u.uid)}" ${state.addMemberSelectedUids.has(u.uid) ? "checked" : ""} />
        ${userAvatarHtml(u.uid, "sm", false)}
        <span class="row-main">
          <span class="row-title" style="display:block">${escapeHtml(getDisplayName(u.uid))}</span>
          <span class="row-meta">${escapeHtml(u.username ? `@${u.username}` : u.email || "")}</span>
        </span>
      </label>
    `
    )
    .join("");

  els.addMemberList.querySelectorAll("input[type='checkbox']").forEach((cb) => {
    cb.addEventListener("change", () => {
      if (cb.checked) state.addMemberSelectedUids.add(cb.value);
      else state.addMemberSelectedUids.delete(cb.value);
    });
  });
}

async function confirmAddMembers() {
  const conv = getActiveConv();
  if (!conv || state.addMemberSelectedUids.size === 0) {
    closeAllModals();
    return;
  }
  const toAdd = Array.from(state.addMemberSelectedUids);
  try {
    await updateDoc(doc(db, "conversations", conv.id), {
      participants: arrayUnion(...toAdd),
    });
    const names = toAdd.map((id) => getRealName(id)).join(", ");
    await addSystemMessage(conv.id, `${state.myProfile?.displayName || "Someone"} added ${names}.`);
    closeAllModals();
    showToast(`Added ${names}.`);
  } catch (err) {
    showToast(mapFirestoreError(err), true);
  }
}

/* --------------------------------------------------------------------------
   Modal Manager
   -------------------------------------------------------------------------- */
function showModal(modalEl) {
  [els.modalGroup, els.modalAddMember, els.modalNickname, els.modalConfirm].forEach((m) =>
    m.classList.add("hidden")
  );
  els.modalBackdrop.classList.remove("hidden");
  modalEl.classList.remove("hidden");
}

function closeAllModals() {
  els.modalBackdrop.classList.add("hidden");
  [els.modalGroup, els.modalAddMember, els.modalNickname, els.modalConfirm].forEach((m) =>
    m.classList.add("hidden")
  );
  state.confirmCallback = null;
}

function openConfirmModal({ title, message, confirmLabel = "Confirm", onConfirm }) {
  els.modalConfirmTitle.textContent = title;
  els.modalConfirmMessage.textContent = message;
  els.btnConfirmAction.textContent = confirmLabel;
  state.confirmCallback = onConfirm;
  showModal(els.modalConfirm);
}

/* --------------------------------------------------------------------------
   Event Wiring
   -------------------------------------------------------------------------- */
document.querySelectorAll("[data-auth-mode]").forEach((btn) => {
  btn.addEventListener("click", () => setAuthMode(btn.dataset.authMode));
});
els.authForm.addEventListener("submit", handleAuthSubmit);
els.btnGoogleSignin.addEventListener("click", handleGoogleSignIn);
els.btnForgotPassword.addEventListener("click", handleForgotPassword);
els.authThemeToggle.addEventListener("click", toggleTheme);
els.themeToggle.addEventListener("click", () => {
  toggleTheme();
  if (state.activeTab === "profile") renderProfileEditor();
});

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => setActiveTab(btn.dataset.tab));
});
els.railAvatarBtn.addEventListener("click", () => setActiveTab("profile"));

els.sidebarSearch.addEventListener("input", () => {
  state.searchQuery = els.sidebarSearch.value;
  renderSidebar();
});

document.querySelectorAll("[data-chat-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.chatFilter = btn.dataset.chatFilter;
    document.querySelectorAll("[data-chat-filter]").forEach((b) =>
      b.classList.toggle("active", b.dataset.chatFilter === state.chatFilter)
    );
    renderChatsList();
  });
});

els.btnNewGroupTop.addEventListener("click", openCreateGroupModal);
els.emptyNewGroup.addEventListener("click", openCreateGroupModal);
els.emptyFindPeople.addEventListener("click", () => setActiveTab("people"));

els.btnMobileBack.addEventListener("click", () => {
  els.appShell.classList.remove("mobile-chat-open");
  closeDrawer();
});

els.chatHeaderProfile.addEventListener("click", toggleDrawer);
els.btnChatInfo.addEventListener("click", toggleDrawer);
els.btnCloseDrawer.addEventListener("click", closeDrawer);
els.drawerBackdrop.addEventListener("click", closeDrawer);

els.btnChatNickname.addEventListener("click", () => {
  const conv = getActiveConv();
  const otherUid = getOtherUid(conv);
  if (otherUid) openNicknameModal(otherUid);
});

els.btnChatBlock.addEventListener("click", () => {
  const conv = getActiveConv();
  const otherUid = getOtherUid(conv);
  if (!otherUid) return;
  if (isBlockedByMe(otherUid)) unblockUser(otherUid);
  else confirmBlockUser(otherUid);
});

els.btnBannerUnblock.addEventListener("click", () => {
  const conv = getActiveConv();
  const otherUid = getOtherUid(conv);
  if (otherUid) unblockUser(otherUid);
});

els.chatComposer.addEventListener("submit", sendMessage);
els.messageInput.addEventListener("input", autoGrowTextarea);
els.messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage(e);
  }
});

els.btnCancelReply.addEventListener("click", () => {
  state.replyTo = null;
  hideReplyBar();
});

els.btnEmoji.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleEmojiPicker();
});
els.emojiPicker.addEventListener("click", (e) => e.stopPropagation());
els.emojiSearch.addEventListener("input", () => {
  state.emojiSearch = els.emojiSearch.value;
  renderEmojiPicker();
});

els.createGroupForm.addEventListener("submit", handleCreateGroup);
els.groupMemberSearch.addEventListener("input", renderGroupMemberChecklist);
els.addMemberSearch.addEventListener("input", renderAddMemberChecklist);
els.btnConfirmAddMembers.addEventListener("click", confirmAddMembers);

els.nicknameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  saveNickname(state.nicknameTargetUid, els.nicknameInput.value);
});
els.btnClearNickname.addEventListener("click", () => {
  saveNickname(state.nicknameTargetUid, "");
});

els.btnConfirmAction.addEventListener("click", async () => {
  const cb = state.confirmCallback;
  closeAllModals();
  if (typeof cb === "function") await cb();
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", closeAllModals);
});
els.modalBackdrop.addEventListener("click", (e) => {
  if (e.target === els.modalBackdrop) closeAllModals();
});

document.addEventListener("click", () => {
  closeReactionPopover();
  hideEmojiPicker();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeAllModals();
    closeReactionPopover();
    hideEmojiPicker();
    if (state.drawerOpen) closeDrawer();
  }
});

// Update online/offline presence gracefully
window.addEventListener("beforeunload", () => {
  if (state.user) {
    updateDoc(doc(db, "users", state.user.uid), {
      isOnline: false,
      lastSeen: serverTimestamp(),
    }).catch(() => {});
  }
});

document.addEventListener("visibilitychange", () => {
  if (!state.user) return;
  updateDoc(doc(db, "users", state.user.uid), {
    isOnline: document.visibilityState === "visible",
    lastSeen: serverTimestamp(),
  }).catch(() => {});
});

/* --------------------------------------------------------------------------
   Auth Gate Bootstrap
   -------------------------------------------------------------------------- */
onAuthStateChanged(auth, async (user) => {
  els.bootScreen.classList.add("hidden");

  if (!user) {
    state.user = null;
    state.myProfile = null;
    profileDraftInitializedForUid = null;
    cleanupListeners();
    els.appShell.classList.add("hidden");
    els.authView.classList.remove("hidden");
    return;
  }

  state.user = user;
  els.authView.classList.add("hidden");
  els.appShell.classList.remove("hidden");
  setActiveTab(state.activeTab || "chats");

  try {
    state.myProfile = await ensureUserProfile(user);
    renderRailAvatar();
  } catch (err) {
    setFirestoreError(err);
  }

  startListeners(user.uid);
});
