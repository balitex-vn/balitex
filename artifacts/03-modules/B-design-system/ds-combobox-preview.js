/**
 * Preview-only behavior for static HTML (catalog, ui-preview).
 * Production UI implements the same rules in React.
 */
(function () {
  function normalize(text) {
    return String(text)
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "");
  }

  function isListFilter(root) {
    return root.getAttribute("data-ds-combobox-variant") === "list-filter";
  }

  function optionSearchText(option) {
    return normalize(option.textContent.replace(/\s+/g, " "));
  }

  function applyFilter(root, query) {
    const list = root.querySelector("[data-ds-combobox-list]");
    if (!list) return;
    const empty = root.querySelector("[data-ds-combobox-empty]");
    const q = normalize(query);
    let visible = 0;
    list.querySelectorAll(".ds-combobox__option").forEach((opt) => {
      const show = !q || optionSearchText(opt).includes(q);
      opt.hidden = !show;
      if (show) visible += 1;
    });
    if (empty) empty.hidden = visible > 0;
  }

  function getTrigger(root) {
    return root.querySelector("[data-ds-combobox-trigger]");
  }

  function hasCommittedSelection(root) {
    return root.dataset.dsComboboxSelectedLabel != null && root.dataset.dsComboboxSelectedLabel !== "";
  }

  function syncTypeaheadClear(root) {
    const clearBtn = root.querySelector("[data-ds-combobox-clear]");
    const typeInput = root.querySelector("[data-ds-combobox-input]");
    if (!clearBtn || !typeInput || !isListFilter(root)) return;

    const typed = typeInput.value.trim().length > 0;
    const show = hasCommittedSelection(root) || typed;
    if (show) {
      clearBtn.removeAttribute("hidden");
    } else {
      clearBtn.setAttribute("hidden", "");
    }
  }

  function setOpen(root, open) {
    const panel = root.querySelector("[data-ds-combobox-panel]");
    const control = root.querySelector(".ds-combobox__control");
    const trigger = getTrigger(root);
    if (open) {
      root.setAttribute("data-ds-combobox-open", "");
    } else {
      root.removeAttribute("data-ds-combobox-open");
    }
    if (panel) panel.hidden = !open;
    if (control) control.classList.toggle("ds-combobox__control--open", open);
    if (trigger) trigger.setAttribute("aria-expanded", open ? "true" : "false");
    const typeInput = root.querySelector("[data-ds-combobox-input]");
    if (typeInput) typeInput.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      const filter = root.querySelector("[data-ds-combobox-filter]");
      if (filter) {
        filter.focus();
        filter.select();
      } else if (typeInput) {
        typeInput.focus();
      }
    } else if (typeInput && hasCommittedSelection(root)) {
      typeInput.value = root.dataset.dsComboboxSelectedLabel || "";
    } else if (typeInput && isListFilter(root)) {
      typeInput.value = "";
    }
    syncTypeaheadClear(root);
  }

  function syncValueDisplay(root) {
    const valueEl = root.querySelector("[data-ds-combobox-value]");
    const placeholderEl = root.querySelector("[data-ds-combobox-placeholder]");
    const clearBtn = root.querySelector("[data-ds-combobox-clear]");
    const label = root.dataset.dsComboboxSelectedLabel || "";
    const hasValue = Boolean(label);
    if (valueEl) {
      valueEl.textContent = label;
      valueEl.hidden = !hasValue;
    }
    if (placeholderEl) placeholderEl.hidden = hasValue;
    if (clearBtn && getTrigger(root)) clearBtn.hidden = !hasValue;
    syncTypeaheadClear(root);
  }

  function setSelected(root, option) {
    const label =
      option.getAttribute("data-ds-combobox-label") ||
      option.textContent.replace(/\s+/g, " ").trim();
    root.dataset.dsComboboxSelectedValue = option.getAttribute("data-ds-combobox-value") || "";
    root.dataset.dsComboboxSelectedLabel = label;
    root.querySelectorAll(".ds-combobox__option").forEach((opt) => {
      opt.classList.toggle("ds-combobox__option--selected", opt === option);
      opt.setAttribute("aria-selected", opt === option ? "true" : "false");
    });
    syncValueDisplay(root);
    const typeInput = root.querySelector("[data-ds-combobox-input]");
    if (typeInput) typeInput.value = label;
    const filter = root.querySelector("[data-ds-combobox-filter]");
    if (filter) filter.value = "";
    applyFilter(root, "");
    setOpen(root, false);
  }

  function beginTypeaheadEdit(root) {
    const typeInput = root.querySelector("[data-ds-combobox-input]");
    if (!typeInput) return;
    typeInput.value = "";
    applyFilter(root, "");
    setOpen(root, true);
    syncTypeaheadClear(root);
  }

  function clearSelection(root) {
    delete root.dataset.dsComboboxSelectedValue;
    delete root.dataset.dsComboboxSelectedLabel;
    root.querySelectorAll(".ds-combobox__option").forEach((opt) => {
      opt.classList.remove("ds-combobox__option--selected");
      opt.setAttribute("aria-selected", "false");
    });
    syncValueDisplay(root);
    const typeInput = root.querySelector("[data-ds-combobox-input]");
    if (typeInput) typeInput.value = "";
    const filter = root.querySelector("[data-ds-combobox-filter]");
    if (filter) filter.value = "";
    applyFilter(root, "");
    syncTypeaheadClear(root);
  }

  function initCombobox(root) {
    if (root.classList.contains("ds-combobox--disabled")) return;

    const mode = root.getAttribute("data-ds-combobox-mode") || "typeahead";
    const trigger = getTrigger(root);
    const panel = root.querySelector("[data-ds-combobox-panel]");
    if (panel) panel.hidden = true;

    if (root.hasAttribute("data-ds-combobox-initial")) {
      const initial = root.getAttribute("data-ds-combobox-initial") ?? "";
      const opt = Array.from(root.querySelectorAll(".ds-combobox__option")).find(
        (el) => (el.getAttribute("data-ds-combobox-value") ?? "") === initial,
      );
      if (opt) {
        root.dataset.dsComboboxSelectedValue = initial;
        root.dataset.dsComboboxSelectedLabel =
          opt.getAttribute("data-ds-combobox-label") ||
          opt.textContent.replace(/\s+/g, " ").trim();
        opt.classList.add("ds-combobox__option--selected");
        opt.setAttribute("aria-selected", "true");
      }
    }
    syncValueDisplay(root);
    const typeInput = root.querySelector("[data-ds-combobox-input]");
    if (typeInput && hasCommittedSelection(root)) {
      typeInput.value = root.dataset.dsComboboxSelectedLabel || "";
    }

    if (trigger) {
      trigger.addEventListener("click", (e) => {
        if (e.target.closest("[data-ds-combobox-clear]")) return;
        const open = !root.hasAttribute("data-ds-combobox-open");
        setOpen(root, open);
      });
    }

    const clearEl = root.querySelector("[data-ds-combobox-clear]");
    clearEl?.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    clearEl?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      clearSelection(root);
      setOpen(root, false);
    });

    root.querySelector("[data-ds-combobox-filter]")?.addEventListener("input", (e) => {
      applyFilter(root, e.target.value);
    });

    root.querySelector("[data-ds-combobox-filter]")?.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(root, false);
      }
    });

    const typeaheadControl = root.querySelector(".ds-combobox__control");
    if (typeInput && mode === "typeahead") {
      typeaheadControl?.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        if (e.target.closest("[data-ds-combobox-panel]")) return;
        if (e.target.closest("[data-ds-combobox-clear]")) return;
        if (isListFilter(root)) {
          if (e.target.closest("[data-ds-combobox-clear]")) return;
          if (e.target.closest(".ds-combobox__chevron")) {
            setOpen(root, !root.hasAttribute("data-ds-combobox-open"));
            return;
          }
          if (e.target.closest("[data-ds-combobox-input]")) {
            if (!root.hasAttribute("data-ds-combobox-open")) setOpen(root, true);
            return;
          }
        }
        beginTypeaheadEdit(root);
      });
      typeInput.addEventListener("focus", () => {
        if (isListFilter(root)) {
          if (!root.hasAttribute("data-ds-combobox-open")) setOpen(root, true);
          return;
        }
        if (!root.hasAttribute("data-ds-combobox-open")) beginTypeaheadEdit(root);
      });
      typeInput.addEventListener("input", (e) => {
        setOpen(root, true);
        applyFilter(root, e.target.value);
        syncTypeaheadClear(root);
      });
      typeInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setOpen(root, false);
        }
      });
    } else if (typeInput) {
      typeInput.addEventListener("focus", () => setOpen(root, true));
      typeInput.addEventListener("input", (e) => {
        setOpen(root, true);
        applyFilter(root, e.target.value);
        syncTypeaheadClear(root);
      });
      typeInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setOpen(root, false);
        }
      });
    }

    root.querySelectorAll(".ds-combobox__option").forEach((opt) => {
      opt.addEventListener("mousedown", (e) => {
        e.preventDefault();
        setSelected(root, opt);
      });
      opt.addEventListener("mouseenter", () => {
        root.querySelectorAll(".ds-combobox__option").forEach((o) => {
          o.classList.toggle("ds-combobox__option--active", o === opt && !o.hidden);
        });
      });
    });

    root.querySelector("[data-ds-combobox-list]")?.addEventListener("mouseleave", () => {
      root.querySelectorAll(".ds-combobox__option--active").forEach((o) => {
        o.classList.remove("ds-combobox__option--active");
      });
    });

    if (mode === "typeahead") {
      setOpen(root, false);
      syncTypeaheadClear(root);
    }
  }

  document.querySelectorAll("[data-ds-combobox]").forEach(initCombobox);

  document.addEventListener("click", (e) => {
    document.querySelectorAll("[data-ds-combobox][data-ds-combobox-open]").forEach((root) => {
      if (!root.contains(e.target)) setOpen(root, false);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    document.querySelectorAll("[data-ds-combobox][data-ds-combobox-open]").forEach((root) => {
      setOpen(root, false);
    });
  });
})();