const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "123456",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty",
  "qwerty123",
  "abc123",
  "letmein",
  "welcome",
  "admin",
  "admin123",
  "iloveyou",
  "monkey",
  "dragon",
  "passw0rd",
  "111111",
  "000000",
]);

const SEQUENTIAL_PATTERNS = [
  "0123",
  "1234",
  "2345",
  "3456",
  "4567",
  "5678",
  "6789",
  "9876",
  "8765",
  "7654",
  "6543",
  "5432",
  "4321",
  "3210",
  "qwerty",
  "asdfgh",
  "zxcvbn",
];

/**
 * Checks whether the password matches a known common password or predictable pattern.
 * @param {string} password
 * @returns {boolean}
 */
export function hasPredictablePattern(password) {
  if (!password) {
    return false;
  }

  const lower = password.toLowerCase();

  if (COMMON_PASSWORDS.has(lower)) {
    return true;
  }

  for (const common of COMMON_PASSWORDS) {
    if (common.length >= 6 && lower.includes(common)) {
      return true;
    }
  }

  // Repeated single character four or more times in a row (e.g. "aaaa", "1111")
  if (/(.)\1{3,}/.test(password)) {
    return true;
  }

  for (const seq of SEQUENTIAL_PATTERNS) {
    if (lower.includes(seq)) {
      return true;
    }
  }

  return false;
}

/**
 * Evaluates password criteria, strength level, and actionable suggestions locally.
 * @param {string} password
 */
export function evaluatePassword(password) {
  if (!password || password.length === 0) {
    return {
      isEmpty: true,
      level: "empty",
      label: "Not entered",
      percent: 0,
      criteria: {
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false,
      },
      suggestions: [],
      allRequirementsMet: false,
    };
  }

  const criteria = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(password),
  };

  const metCount = Object.values(criteria).filter(Boolean).length;
  const predictable = hasPredictablePattern(password);

  const suggestions = [];
  if (!criteria.length) {
    suggestions.push("Password is too short. Use at least 8 characters.");
  }
  if (!criteria.uppercase) {
    suggestions.push("Add uppercase letters.");
  }
  if (!criteria.lowercase) {
    suggestions.push("Include lowercase letters.");
  }
  if (!criteria.number) {
    suggestions.push("Add numbers.");
  }
  if (!criteria.special) {
    suggestions.push("Include special characters.");
  }
  if (predictable) {
    suggestions.push("Avoid common passwords and predictable patterns.");
  }

  // Determine strength score (1 to 5)
  let score = metCount;

  if (COMMON_PASSWORDS.has(password.toLowerCase()) || password.length < 5) {
    score = 1;
  } else {
    if (!criteria.length && score > 2) {
      // Passwords shorter than 8 characters cannot be Strong or Very Strong
      score = 2;
    }
    if (predictable && score > 2) {
      score -= 1;
    }
    if (score < 1) {
      score = 1;
    }
  }

  const strengthLevels = {
    1: { level: "very-weak", label: "Very Weak", percent: 20 },
    2: { level: "weak", label: "Weak", percent: 40 },
    3: { level: "medium", label: "Medium", percent: 60 },
    4: { level: "strong", label: "Strong", percent: 80 },
    5: { level: "very-strong", label: "Very Strong", percent: 100 },
  };

  const result = strengthLevels[score];
  const allRequirementsMet = metCount === 5 && !predictable;

  return {
    isEmpty: false,
    level: result.level,
    label: result.label,
    percent: result.percent,
    criteria,
    suggestions,
    allRequirementsMet,
  };
}

/**
 * Updates theme attributes and button state, storing only the theme preference.
 * @param {"light" | "dark"} theme
 * @param {HTMLElement} toggleButton
 * @param {HTMLElement} themeLabel
 */
function applyTheme(theme, toggleButton, themeLabel) {
  document.documentElement.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  toggleButton.setAttribute("aria-pressed", String(isDark));
  toggleButton.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
  themeLabel.textContent = isDark ? "Light Mode" : "Dark Mode";
}

function initializeApp() {
  const passwordInput = document.getElementById("password-input");
  const toggleVisibilityBtn = document.getElementById("toggle-visibility");
  const clearPasswordBtn = document.getElementById("clear-password");
  const strengthLabel = document.getElementById("strength-label");
  const strengthBar = document.getElementById("strength-bar");
  const strengthProgressbar = document.getElementById("strength-progressbar");
  const criteriaItems = document.querySelectorAll(".criteria-item");
  const suggestionsContainer = document.getElementById("suggestions-container");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");

  if (
    !passwordInput ||
    !toggleVisibilityBtn ||
    !clearPasswordBtn ||
    !strengthLabel ||
    !strengthBar ||
    !strengthProgressbar ||
    !suggestionsContainer ||
    !themeToggleBtn ||
    !themeLabel
  ) {
    return;
  }

  // Initialize theme from attribute set on load (default light)
  const initialTheme =
    document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
  applyTheme(initialTheme, themeToggleBtn, themeLabel);

  themeToggleBtn.addEventListener("click", () => {
    const currentTheme =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme, themeToggleBtn, themeLabel);

    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // Ignore storage access errors
    }
  });

  function renderEvaluation(password) {
    const evaluation = evaluatePassword(password);

    clearPasswordBtn.disabled = evaluation.isEmpty;

    // Update strength meter
    strengthLabel.textContent = evaluation.label;
    strengthLabel.setAttribute("data-level", evaluation.level);
    strengthBar.setAttribute("data-level", evaluation.level);
    strengthProgressbar.setAttribute("aria-valuenow", String(evaluation.percent));

    // Update criteria checklist
    criteriaItems.forEach((item) => {
      const key = item.getAttribute("data-criterion");
      const isMet = Boolean(key && evaluation.criteria[key]);
      item.setAttribute("data-met", String(isMet));
    });

    // Update suggestions
    suggestionsContainer.textContent = "";

    if (evaluation.isEmpty) {
      suggestionsContainer.setAttribute("data-state", "empty");
      const placeholder = document.createElement("p");
      placeholder.className = "suggestions-placeholder";
      placeholder.textContent =
        "Start typing a password above to see personalized suggestions.";
      suggestionsContainer.appendChild(placeholder);
      return;
    }

    if (evaluation.allRequirementsMet) {
      suggestionsContainer.setAttribute("data-state", "success");
      const successMsg = document.createElement("p");
      successMsg.className = "suggestions-success";
      successMsg.textContent =
        "Good job! Your password meets all the basic strength requirements.";
      suggestionsContainer.appendChild(successMsg);
      return;
    }

    suggestionsContainer.setAttribute("data-state", "list");
    const list = document.createElement("ul");
    list.className = "suggestions-list";

    evaluation.suggestions.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      list.appendChild(li);
    });

    suggestionsContainer.appendChild(list);
  }

  passwordInput.addEventListener("input", (event) => {
    renderEvaluation(event.target.value);
  });

  toggleVisibilityBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    toggleVisibilityBtn.textContent = isHidden ? "Hide" : "Show";
    toggleVisibilityBtn.setAttribute("aria-pressed", String(isHidden));
    toggleVisibilityBtn.setAttribute(
      "aria-label",
      isHidden ? "Hide password" : "Show password"
    );
  });

  clearPasswordBtn.addEventListener("click", () => {
    passwordInput.value = "";
    passwordInput.type = "password";
    toggleVisibilityBtn.textContent = "Show";
    toggleVisibilityBtn.setAttribute("aria-pressed", "false");
    toggleVisibilityBtn.setAttribute("aria-label", "Show password");
    renderEvaluation("");
    passwordInput.focus();
  });

  // Ensure initial UI state matches empty input
  renderEvaluation(passwordInput.value);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeApp);
  } else {
    initializeApp();
  }
}
