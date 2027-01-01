/*!
 * yii2-extensions/filepond | BSD-3-Clause
 * FilePond v5.0.8 | (c) 2017-2026 Pqina B.V. | MIT | https://filepond.com
 * Cropper.js v2.3.1 | (c) 2015-present Chen Fengyuan | MIT
 * Full license texts of the bundled packages: THIRD-PARTY-NOTICES.txt
 */
(() => {
  // node_modules/filepond/esm/utils/array.js
  var f = Object.freeze([]);
  function o(t24) {
    return Array.isArray(t24) ? t24 : [t24];
  }
  function s(t24, e22, r24 = (n22) => n22 !== e22) {
    return [...t24.filter(r24), e22];
  }
  function c(t24, e22, r24 = 0) {
    const n22 = r24 === 0 ? 1 : -1;
    t24.sort((i21, u23) => i21[e22] < u23[e22] ? -1 * n22 : i21[e22] > u23[e22] ? 1 * n22 : 0);
  }
  function l(t24, e22) {
    return t24.filter((r24) => !e22(r24));
  }
  function a(t24, e22) {
    let r24 = [];
    return t24.filter(e22).forEach((i21) => {
      const u23 = t24.indexOf(i21);
      r24.push(...t24.splice(u23, 1));
    }), r24;
  }
  function y(t24) {
    return t24.filter(Boolean);
  }
  function h(t24, e22, ...r24) {
    return [...t24.slice(0, e22), ...r24, ...t24.slice(e22)];
  }
  function A(t24, e22, r24) {
    const n22 = t24[e22];
    return t24.splice(e22, 1), t24.splice(r24, 0, n22), t24;
  }
  function R(t24, e22) {
    if (t24 === e22)
      return true;
    if (t24.length !== e22.length)
      return false;
    for (let r24 = 0; r24 < t24.length; r24++)
      if (t24[r24] !== e22[r24])
        return false;
    return true;
  }

  // node_modules/filepond/esm/utils/abort.js
  function t(r24, o32) {
    return !!r24 && r24.aborted && o32 === r24.reason;
  }

  // node_modules/filepond/esm/utils/pubsub.js
  function o2() {
    let n22 = [];
    return {
      /** Subscribe to an event */
      on(u23, s23) {
        const t24 = { event: u23, callback: s23 };
        return n22.push(t24), () => {
          n22 = n22.filter((e22) => e22 !== t24);
        };
      },
      /** Publish an event */
      pub(u23, s23) {
        const t24 = n22.filter((e22) => e22.event === u23);
        for (const e22 of t24)
          n22.includes(e22) && e22.callback(s23);
      }
    };
  }

  // node_modules/filepond/esm/utils/object.js
  var b = Object.freeze({});
  function d(r24, e22) {
    for (const [t24, n22] of Object.entries(r24)) {
      if (F(n22) && F(e22[t24])) {
        if (n22.toString() !== e22[t24].toString())
          return false;
        continue;
      }
      if (n22 !== e22[t24])
        return false;
    }
    return true;
  }
  function v(r24, e22) {
    const t24 = { ...r24 };
    for (const n22 of Object.keys(e22)) {
      const i21 = e22[n22], s23 = Object.hasOwn(r24, n22) ? r24[n22] : void 0;
      t24[n22] = D(i21) ? v(D(s23) ? s23 : {}, i21) : i21;
    }
    return t24;
  }
  function l2(r24, e22) {
    for (const [t24, n22] of Object.entries(r24))
      if (h2(n22)) {
        if (!l2(n22, e22[t24]))
          return false;
      } else if (u(n22)) {
        if (!y2(n22, e22[t24]))
          return false;
      } else if (n22 !== e22[t24])
        return false;
    return true;
  }
  function y2(r24, e22) {
    if (!u(r24) || !u(e22))
      return false;
    for (let t24 = 0; t24 < r24.length; t24++) {
      if (w(r24[t24]) && w(e22[t24]))
        return l2(r24, e22);
      if (r24[t24] !== e22[t24])
        return false;
    }
    return true;
  }
  function h3(r24 = {}, e22) {
    return r24.hasOwnProperty(e22);
  }
  function w2(r24, e22) {
    const t24 = Object.getOwnPropertyDescriptors(r24), n22 = Object.getOwnPropertyDescriptors(e22);
    return Object.entries(t24).forEach(([i21, { get: s23, set: c25, value: p25 }]) => {
      n22[i21] || (s23 || c25 ? Object.defineProperty(e22, i21, {
        set: c25 ? (a25) => r24[i21] = a25 : void 0,
        get: s23 ? () => r24[i21] : void 0
      }) : F(p25) && (e22[i21] = r24[i21]));
    }), e22;
  }

  // node_modules/filepond/esm/utils/test.js
  function e(t24, n22 = true) {
    let r24 = null;
    return () => n22 && !y3() ? false : (r24 === null && (r24 = t24()), r24);
  }
  function g(t24) {
    return t24 === void 0;
  }
  function b2(t24) {
    return t24 == null;
  }
  function o3(t24) {
    return typeof t24 == "string";
  }
  function m(t24) {
    return typeof t24 == "number";
  }
  function O(t24) {
    return typeof t24 == "boolean";
  }
  function F(t24) {
    return typeof t24 == "function";
  }
  function j(t24) {
    return t24 instanceof HTMLElement;
  }
  function A2(t24) {
    let n22;
    try {
      n22 = new URL(t24);
    } catch {
      return false;
    }
    return n22.protocol === "http:" || n22.protocol === "https:";
  }
  function E(t24) {
    return t24 instanceof RegExp;
  }
  function s2(t24) {
    return Object.getPrototypeOf(t24) === Object.prototype;
  }
  function h2(t24) {
    return t24 && typeof t24 == "object" && !Array.isArray(t24);
  }
  function D(t24) {
    if (t24 === null || typeof t24 != "object") return false;
    const n22 = Object.getPrototypeOf(t24);
    return n22 === Object.prototype || n22 === null;
  }
  function w(t24) {
    return t24 && typeof t24 == "object";
  }
  function u(t24) {
    return Array.isArray(t24);
  }
  function P(t24) {
    return t24 instanceof HTMLCanvasElement;
  }
  function c2(t24) {
    return t24 instanceof Blob;
  }
  function T(t24) {
    return t24 instanceof Blob && !a2(t24);
  }
  function a2(t24) {
    return t24 instanceof File;
  }
  function l3(t24) {
    return t24 instanceof DataTransfer;
  }
  function B(t24) {
    return !!(c2(t24) && /video/i.test(t24.type));
  }
  function x(t24) {
    return !!(c2(t24) && /image/i.test(t24.type));
  }
  function R2(t24) {
    return l3(t24.src);
  }
  function U(t24) {
    return o3(t24) && t24.startsWith("unit");
  }
  function S(t24) {
    return h3(t24, "template");
  }
  function M(t24) {
    return !!(t24 && s2(t24) && !u(t24.entries));
  }
  function C(t24) {
    return !!(t24 && s2(t24) && u(t24.entries));
  }
  function H(t24) {
    return t24?.isDirectory;
  }
  function I(t24) {
    return t24?.isFile;
  }
  function y3() {
    return i === null && (i = typeof window < "u" && typeof window.document < "u"), i;
  }
  var i = null;
  var N = e(() => /^((?!chrome|android).)*(safari|iphone|ipad)/i.test(navigator.userAgent));
  var K = e(() => /Firefox/.test(navigator.userAgent));
  var V = e(() => /iPhone|iPad|iPod/.test(navigator.userAgent) || p() && navigator.maxTouchPoints >= 1);
  var p = e(() => {
    const { platform: t24 } = "userAgentData" in navigator ? navigator.userAgentData : navigator;
    return /^mac/i.test(t24);
  });

  // node_modules/filepond/esm/utils/sleep.js
  function n(e22 = 0) {
    return new Promise((t24) => setTimeout(t24, e22));
  }

  // node_modules/filepond/esm/utils/support.js
  var c3 = e(
    () => "requestFullscreen" in document.documentElement
  );
  var l4 = e(() => "requestVideoFrameCallback" in document.createElement("video"));
  var p2 = e(
    // @ts-ignore
    () => !!globalThis.scheduler?.yield
  );
  var a3 = e(() => "escape" in RegExp);
  var d2 = e(() => "CommandEvent" in window);
  var r = e(() => {
    const s23 = document.createElement("div");
    s23.style.transition = "display 1s allow-discrete", document.body.append(s23);
    const t24 = getComputedStyle(s23);
    t24.display, s23.style.display = "none";
    const o32 = t24.display !== "none";
    return s23.remove(), o32;
  });
  var u2 = e(() => r() && !N());

  // node_modules/filepond/esm/common/yield.js
  var c4 = async function() {
    return await scheduler.yield();
  };
  var d3 = async function() {
    return await n(0);
  };
  var u3 = p2() ? c4 : d3;

  // node_modules/filepond/esm/core/taskScheduler.js
  var o4 = {
    QUEUED: 1,
    ACTIVE: 2,
    FAILED: 3,
    HALTED: 4
  };
  function $(v19) {
    const { log: g12 = void 0 } = v19 ?? {}, { on: C17, pub: f17 } = o2(), s23 = [], i21 = /* @__PURE__ */ new Map();
    function F14(t24) {
      return t24.state === o4.QUEUED || t24.state === o4.ACTIVE;
    }
    function m19(t24) {
      return t24.state === o4.QUEUED;
    }
    function Q8(t24) {
      return t24.state === o4.ACTIVE;
    }
    function L12(t24, r24) {
      return o3(t24) && F(r24);
    }
    function E12(t24, r24) {
      let n22 = 0;
      for (let e22 = 0; e22 < r24.length; e22++)
        t24.order >= r24[e22].order && (n22 = e22 + 1);
      r24.splice(n22, 0, t24);
    }
    function B14(t24) {
      E12(t24, s23);
      let r24 = i21.get(t24.group);
      r24 || (r24 = [], i21.set(t24.group, r24)), E12(t24, r24);
    }
    function d24(t24) {
      a(
        s23,
        (n22) => n22.group === t24.group && n22.fn === t24.fn
      );
      const r24 = i21.get(t24.group);
      r24 && a(r24, (n22) => n22.fn === t24.fn);
    }
    function H10(t24) {
      a(s23, (r24) => r24.group === t24), i21.delete(t24);
    }
    function c25(t24) {
      return i21.get(t24) ?? [];
    }
    function A20(t24, r24) {
      return c25(t24)[0].state === r24;
    }
    function q12(t24) {
      return c25(t24).filter(F14).length > 0;
    }
    function V5(t24) {
      const r24 = c25(t24);
      for (const n22 of r24)
        U12(n22);
    }
    function b20(t24) {
      return c25(t24).filter(m19)[0];
    }
    function S18(t24, r24) {
      const n22 = c25(t24);
      if (n22)
        return n22.find((e22) => e22.fn === r24);
    }
    function y16(t24, r24, n22) {
      const { isSoftFailure: e22 = false } = n22 || {}, l29 = i21.get(t24) ?? [];
      for (const a25 of l29)
        e22 && a25.ignoreSoftFailure || (a25.state = r24);
    }
    function w17() {
      return Array.from(new Set(s23.map((t24) => t24.group)));
    }
    function N13() {
      return i21.keys();
    }
    function R12() {
      return s23.filter(m19).length > 0;
    }
    function P15() {
      return s23.filter(Q8);
    }
    function M14(t24) {
      return P15().filter((r24) => r24.fn === t24.fn);
    }
    function I18(t24) {
      return t24 ? t24.parallel === 1 / 0 || M14(t24).length < t24.parallel : false;
    }
    async function p25() {
      queueMicrotask(D16);
    }
    function D16() {
      if (!R12()) {
        g12?.(s23), f17("idle");
        return;
      }
      g12?.(s23);
      const t24 = w17();
      for (const r24 of t24) {
        if (!A20(r24, o4.QUEUED)) {
          if (A20(r24, o4.HALTED)) {
            const e22 = b20(r24);
            if (!e22 || e22.ignoreSoftFailure === false || !I18(e22))
              continue;
            G10(e22);
          }
          continue;
        }
        const n22 = b20(r24);
        I18(n22) && G10(n22);
      }
    }
    async function G10(t24) {
      const { group: r24, fn: n22, params: e22, abortController: l29 } = t24, { signal: a25 } = l29;
      t24.state = o4.ACTIVE;
      try {
        const u23 = F(e22) ? e22() : e22, T18 = await n22(...u23, { signal: a25 });
        d24(t24), T18 === false && y16(r24, o4.HALTED, { isSoftFailure: true });
      } catch (u23) {
        if (t(a25, u23))
          return;
        f17("error", u23), y16(r24, o4.HALTED), t24.state = o4.FAILED;
      }
      q12(r24) || f17("complete", r24), p25();
    }
    function U12(t24) {
      t24.abortController.signal.aborted || t24.abortController.abort();
    }
    function W7(t24, r24, n22) {
      const {
        parallel: e22 = 1 / 0,
        order: l29 = 0,
        params: a25 = [],
        ignoreSoftFailure: u23 = false
      } = n22 ?? {};
      if (!L12(t24, r24))
        return;
      const T18 = S18(t24, r24);
      if (T18) {
        T18?.state === o4.FAILED && (T18.state = o4.QUEUED, D16());
        return;
      }
      B14({
        group: t24,
        fn: r24,
        params: a25,
        order: l29,
        parallel: e22,
        ignoreSoftFailure: u23,
        state: o4.QUEUED,
        abortController: new AbortController()
      }), p25();
    }
    function j16(t24, r24) {
      const n22 = S18(t24, r24);
      n22 && (U12(n22), d24(n22), p25());
    }
    function x16(t24) {
      if (!t24) {
        for (const r24 of N13())
          x16(r24);
        return;
      }
      V5(t24), H10(t24), f17("abort", t24), f17("complete", t24), p25();
    }
    return {
      on: C17,
      pushTask: W7,
      abortTask: j16,
      abortTasks: x16
    };
  }

  // node_modules/filepond/esm/core/extensionManager.js
  function Z(A20) {
    const { entryTree: c25 } = A20, { on: l29, pub: p25 } = o2(), a25 = [], { insertEntries: v19, replaceEntry: C17, updateEntry: j16, removeEntries: q12 } = c25, x16 = $({ log: void 0 }), u23 = {
      extension: {}
    };
    function S18(n22, s23) {
      u23.extension[n22] = {
        ...g12(n22),
        ...s23
      }, p25("updateExtensionState", u23.extension);
    }
    function g12(n22) {
      return u23.extension[n22] ?? {};
    }
    function M14(n22) {
      delete u23.extension[n22], p25("updateExtensionState", u23.extension);
    }
    function O12(n22, s23) {
      S18(n22, { status: s23 });
    }
    function W7(n22) {
      return u23.extension[n22].status;
    }
    c25.on("removeEntry", ({ entry: n22 }) => {
      x16.abortTasks(n22.id);
    });
    function B14(n22) {
      const s23 = (e22, o32) => e22 === "updateExtensionState" ? l29(e22, o32) : c25.on(e22, o32), i21 = [], t24 = { current: void 0 };
      t24.current = n22({
        // events
        on: s23,
        // get root extension state
        setExtensionState: r24((e22) => {
          S18(t24.current.name, e22);
        }),
        getExtensionState: r24(() => g12(t24.current.name)),
        // get root extension status
        setExtensionStatus: r24(
          (e22) => O12(t24.current.name, e22)
        ),
        // @ts-ignore
        getExtensionStatus: r24(() => W7(t24.current.name)),
        pushTask: function(e22, o32, f17) {
          const z12 = y16(
            t24.current.name
          );
          c25.findEntries(e22) && x16.pushTask(e22, o32, {
            // set order to factor of 100 so in theory there's plenty room for adding manual order
            order: z12.index * 100,
            // when params is a function it is called on run task
            params: () => [c25.findEntries(e22)],
            // add custom options
            ...f17
          });
        },
        abortTask: function(e22, o32) {
          x16.abortTask(e22, o32);
        },
        abortTasks: (e22) => {
          x16.abortTasks(e22);
        },
        setEntries: function(e22) {
          c25.entries = e22;
        },
        getEntries: () => c25.entries,
        // manipulating entry list
        insertEntries: v19,
        removeEntries: q12,
        replaceEntry: C17,
        updateEntry: j16
      });
      function r24(e22) {
        return (...o32) => {
          if (t24.current)
            return e22(...o32);
          i21.push([e22, o32]);
        };
      }
      return i21.forEach(([e22, o32]) => {
        e22(...o32);
      }), t24.current;
    }
    function h22() {
      x16.abortTasks(), a25.map(P15), a25.length = 0;
    }
    function P15(n22) {
      n22.instance.destroy(), M14(n22.instance.name);
    }
    const b20 = {
      // subscribe to events
      on: l29,
      get extensions() {
        return a25.map(({ factory: n22 }) => n22);
      },
      set extensions(n22) {
        if (!u(n22))
          return;
        const s23 = n22.map(
          (t24) => Array.isArray(t24) ? t24[0] : t24
        );
        if (R(s23, b20.extensions)) {
          for (const t24 of n22) {
            if (!u(t24))
              continue;
            const r24 = a25.find((e22) => t24[0] === e22.factory);
            E12(r24, t24[1]);
          }
          return;
        }
        n22.length === 0 && (d24.clear(), h22());
        for (const t24 of a25)
          if (!s23.includes(t24.factory)) {
            P15(t24), a(a25, (r24) => r24 === t24);
            continue;
          }
        for (const [t24, r24] of Object.entries(s23)) {
          const e22 = parseInt(t24, 10), o32 = a25.find((f17) => r24 === f17.factory);
          if (o32) {
            if (o32.index = e22, Array.isArray(n22[e22])) {
              const f17 = n22[e22][1];
              E12(o32, f17);
            }
            continue;
          }
          if (a25.push({
            index: e22,
            factory: r24,
            instance: B14(r24)
          }), Array.isArray(n22[e22])) {
            const f17 = n22[e22][1];
            E12(a25.at(-1), f17);
          }
        }
        c(a25, "index"), Object.entries(d24.get("*") ?? []).forEach(
          ([t24, r24]) => {
            k10(t24, r24);
          }
        );
        for (const [t24, r24] of d24)
          t24 !== "*" && T18(t24, r24);
        const i21 = a25.map((t24) => t24.instance.name);
        p25("setExtensions", { extensionNames: i21 }), c25.entries = [...c25.entries];
      },
      propagateExtensionProperty: k10,
      setExtensionProperties: T18,
      getExtensionProperties: K8,
      // access manager state
      getState() {
        return u23.extension;
      },
      // destroy FilePond instance
      destroy() {
        h22();
      }
    };
    function k10(n22, s23) {
      const i21 = { [n22]: s23 }, t24 = R12(n22);
      for (const r24 of t24)
        E12(r24, i21);
      m19("*", i21);
    }
    function T18(n22, s23) {
      const i21 = y16(n22);
      i21 ? E12(i21, s23) : m19(n22, s23);
    }
    function K8(n22) {
      const s23 = y16(n22);
      if (!s23)
        return;
      const { instance: i21 } = s23;
      if (i21)
        return i21.getProps();
    }
    function E12(n22, s23) {
      s23 && (n22.instance.setProps(s23), m19(n22.instance.name, s23));
    }
    function R12(n22) {
      return a25.filter((s23) => s23.instance.getPropertyKeys().includes(n22));
    }
    function y16(n22) {
      return a25.find((s23) => s23.instance.name === n22);
    }
    const d24 = /* @__PURE__ */ new Map();
    function m19(n22, s23) {
      d24.set(n22, {
        ...d24.get(n22),
        ...s23
      });
    }
    return b20;
  }

  // node_modules/filepond/esm/utils/string.js
  function a4(e22, t24) {
    return t24(e22.charAt(0)) + e22.slice(1);
  }
  function f2(e22) {
    return a4(e22, (t24) => t24.toUpperCase());
  }
  function g2(e22 = 11) {
    return Math.random().toString(36).substring(2, 2 + Math.min(e22, 11));
  }
  function s3(e22) {
    return a4(e22, (t24) => t24.toLowerCase());
  }
  function m2(e22, t24 = "-") {
    return s3(u4(e22, t24));
  }
  function u4(e22, t24 = "-") {
    return e22.replace(new RegExp(`${t24}.`, "g"), (n22) => n22.charAt(1).toUpperCase());
  }
  var r2 = null;
  function x2() {
    return r2 === null && (r2 = new Intl.NumberFormat().resolvedOptions().locale), r2;
  }
  function E2(e22, t24) {
    return e22.match(t24)?.[1];
  }
  function b3(e22, t24) {
    return t24.find((n22) => n22.test(e22));
  }
  var c5 = {
    "-": "x2d",
    ";": "x3b",
    "=": "x3d",
    " ": "x20"
  };
  var p3 = (e22) => e22.replace(/[^a-z0-9]/gi, (t24) => "\\" + (c5[t24] || t24));
  var h4 = a3() ? (e22) => RegExp.escape(e22) : (e22) => p3(e22);

  // node_modules/filepond/esm/utils/tree.js
  function a5(r24, o32, n22 = "entries") {
    r24.forEach((t24, i21) => {
      o32(t24, i21), u(t24[n22]) && a5(t24[n22], o32);
    });
  }
  function p4(r24, o32, n22 = "children") {
    r24.forEach((t24, i21) => {
      if (o32(t24, i21))
        return t24;
      u(t24[n22]) && p4(t24[n22], o32);
    });
  }
  var e2 = (r24, o32, n22 = "entries") => {
    const t24 = [];
    for (const [i21, c25] of r24.entries()) {
      if (!c25) {
        t24.push(c25);
        continue;
      }
      const f17 = o32(c25, i21, r24);
      u(f17[n22]) && (f17[n22] = e2(c25[n22], o32, n22)), t24.push(f17);
    }
    return t24;
  };
  var h5 = async (r24, o32, n22 = "entries") => {
    const t24 = [];
    for (const [i21, c25] of r24.entries()) {
      if (!c25) {
        t24.push(c25);
        continue;
      }
      const f17 = await o32(c25, i21, r24);
      u(f17[n22]) && (f17[n22] = await h5(c25[n22], o32, n22)), t24.push(f17);
    }
    return t24;
  };
  var d4 = (r24, o32, n22 = "entries") => {
    const t24 = [];
    for (const i21 of r24) {
      if (!o32(i21))
        continue;
      const c25 = { ...i21 };
      u(c25[n22]) && (c25[n22] = d4(i21[n22], o32, n22)), t24.push(c25);
    }
    return t24;
  };
  var u5 = (r24, o32 = "entries") => {
    let n22 = [];
    for (const t24 of r24)
      n22 = [...n22, t24], Array.isArray(t24[o32]) && n22.push(...u5(t24[o32], o32));
    return n22;
  };
  var l5 = (r24, o32, n22 = "entries") => {
    r24.sort(o32);
    for (const t24 of r24) {
      const i21 = t24[n22];
      i21 && (t24[n22] = l5(i21, o32, n22));
    }
    return r24;
  };

  // node_modules/filepond/esm/common/ssr.js
  var r3 = y3() ? HTMLElement : class {
  };

  // node_modules/filepond/esm/vendor/esm-env/false.js
  var a6 = false;

  // node_modules/filepond/esm/vendor/svelte/src/internal/shared/utils.js
  var p5 = Array.isArray;
  var a7 = Array.prototype.indexOf;
  var i2 = Array.prototype.includes;
  var y4 = Array.from;
  var c6 = Object.defineProperty;
  var s4 = Object.getOwnPropertyDescriptor;
  var f3 = Object.getOwnPropertyDescriptors;
  var v2 = Object.prototype;
  var _ = Array.prototype;
  var u6 = Object.getPrototypeOf;
  var d5 = Object.isExtensible;
  function O2(r24) {
    return typeof r24 == "function";
  }
  var b4 = () => {
  };
  function j2(r24) {
    return typeof r24?.then == "function";
  }
  function l6(r24) {
    for (var e22 = 0; e22 < r24.length; e22++)
      r24[e22]();
  }
  function g3() {
    var r24, e22, t24 = new Promise((o32, n22) => {
      r24 = o32, e22 = n22;
    });
    return { promise: t24, resolve: r24, reject: e22 };
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/constants.js
  var o5 = 2;
  var t2 = 4;
  var n2 = 8;
  var s5 = 16777216;
  var c7 = 16;
  var T2 = 32;
  var C2 = 64;
  var e3 = 128;
  var S2 = 256;
  var A3 = 512;
  var R3 = 1024;
  var F2 = 2048;
  var _2 = 4096;
  var l7 = 8192;
  var N2 = 16384;
  var O3 = 32768;
  var a8 = 33554432;
  var r4 = 65536;
  var D2 = 131072;
  var m3 = 262144;
  var y5 = 524288;
  var I2 = 1048576;
  var b5 = 33554432;
  var L = 2097152;
  var Y = 4194304;
  var i3 = 8388608;
  var B2 = /* @__PURE__ */ Symbol("$state");
  var d6 = /* @__PURE__ */ Symbol("component");
  var H2 = /* @__PURE__ */ Symbol("legacy props");
  var M2 = /* @__PURE__ */ Symbol("");
  var P2 = /* @__PURE__ */ Symbol("attributes");
  var g4 = /* @__PURE__ */ Symbol("class");
  var p6 = /* @__PURE__ */ Symbol("style");
  var G = /* @__PURE__ */ Symbol("text");
  var U2 = new class extends Error {
    name = "StaleReactionError";
    message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
  }();
  var h6 = (
    // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
    !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
  );

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/error-handling.js
  function f4(i21) {
    var n22 = E3;
    if (n22 === null)
      return n3.f |= i3, i21;
    if ((n22.f & O3) === 0 && (n22.f & t2) === 0)
      throw i21;
    h7(i21, n22);
  }
  function h7(i21, n22) {
    if (!(n22 !== null && (n22.f & N2) !== 0)) {
      for (; n22 !== null; ) {
        if ((n22.f & e3) !== 0 && (n22.f & (N2 | a8)) === 0) {
          if ((n22.f & O3) === 0)
            throw i21;
          try {
            n22.b.error(i21);
            return;
          } catch (t24) {
            i21 = t24;
          }
        }
        n22 = n22.parent;
      }
      throw i21;
    }
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/errors.js
  function n4() {
    throw new Error("async_derived_orphan");
  }
  function o6(e22, t24, r24) {
    throw new Error("each_key_duplicate");
  }
  function _3(e22) {
    throw new Error("effect_in_teardown");
  }
  function d7() {
    throw new Error("effect_in_unowned_derived");
  }
  function s6(e22) {
    throw new Error("effect_orphan");
  }
  function f5() {
    throw new Error("effect_update_depth_exceeded");
  }
  function i4(e22) {
    throw new Error("props_invalid_value");
  }
  function v3() {
    throw new Error("state_descriptors_fixed");
  }
  function a9() {
    throw new Error("state_prototype_fixed");
  }
  function p7() {
    throw new Error("state_unsafe_mutation");
  }
  function h8() {
    throw new Error("svelte_boundary_reset_onerror");
  }

  // node_modules/filepond/esm/vendor/svelte/src/constants.js
  var E4 = 1;
  var t3 = 2;
  var A4 = 4;
  var _4 = 8;
  var I3 = 16;
  var T3 = 1;
  var o7 = 4;
  var M3 = 8;
  var n5 = 16;
  var c8 = 4;
  var s7 = 1;
  var S3 = 2;
  var L2 = /* @__PURE__ */ Symbol("uninitialized");
  var N3 = "http://www.w3.org/1999/xhtml";
  var P3 = "http://www.w3.org/2000/svg";
  var C3 = "@attach";

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/operations.js
  var l8;
  var s8;
  var _5;
  var f6;
  function v4() {
    if (l8 === void 0) {
      l8 = window, s8 = /Firefox/.test(navigator.userAgent);
      var e22 = Element.prototype, n22 = Node.prototype, t24 = Text.prototype;
      _5 = s4(n22, "firstChild").get, f6 = s4(n22, "nextSibling").get, d5(e22) && (e22[g4] = void 0, e22[P2] = null, e22[p6] = void 0, e22.__e = void 0), d5(t24) && (t24[G] = void 0);
    }
  }
  function A5(e22 = "") {
    return document.createTextNode(e22);
  }
  // @__NO_SIDE_EFFECTS__
  function i5(e22) {
    return (
      /** @type {TemplateNode | null} */
      _5.call(e22)
    );
  }
  // @__NO_SIDE_EFFECTS__
  function c9(e22) {
    return (
      /** @type {TemplateNode | null} */
      f6.call(e22)
    );
  }
  function T4(e22, n22) {
    return /* @__PURE__ */ i5(e22);
  }
  function h9(e22, n22 = false) {
    {
      var t24 = /* @__PURE__ */ i5(e22);
      return t24 instanceof Comment && t24.data === "" ? /* @__PURE__ */ c9(t24) : t24;
    }
  }
  function S4(e22, n22 = false) {
    return /* @__PURE__ */ i5(e22);
  }
  function y6(e22, n22 = 1, t24 = false) {
    let r24 = e22;
    for (; n22--; )
      r24 = /** @type {TemplateNode} */
      /* @__PURE__ */ c9(r24);
    return r24;
  }
  function b6(e22) {
    e22.textContent = "";
  }
  function w3() {
    return false;
  }
  function H3(e22, n22, t24) {
    return n22 == null || n22 === N3 ? (
      /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
      t24 ? document.createElement(e22, { is: t24 }) : document.createElement(e22)
    ) : (
      /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
      t24 ? document.createElementNS(n22, e22, { is: t24 }) : document.createElementNS(n22, e22)
    );
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/shared/errors.js
  function o8(e22) {
    throw new Error("lifecycle_outside_component");
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/shared/context.js
  function l9(e22) {
    let n22 = e22.p;
    for (; n22 !== null && n22.c === null; )
      n22 = n22.p;
    return n22?.c ?? null;
  }
  function r5(e22, n22) {
    return e22 === null && o8(), e22.c ??= new Map(l9(e22) || void 0);
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/context.js
  var n6 = null;
  function v5(t24) {
    n6 = t24;
  }
  function d8(t24) {
    return (
      /** @type {T} */
      r5(n6).get(t24)
    );
  }
  function g5(t24, e22) {
    return r5(n6).set(t24, e22), e22;
  }
  function C4(t24, e22 = false, r24) {
    n6 = {
      p: n6,
      i: false,
      c: null,
      e: null,
      s: t24,
      x: null,
      r: (
        /** @type {Effect} */
        E3
      ),
      l: null
    };
  }
  function O4(t24) {
    var e22 = (
      /** @type {ComponentContext} */
      n6
    ), r24 = e22.e;
    if (r24 !== null) {
      e22.e = null;
      for (var u23 of r24)
        rn(u23);
    }
    return t24 !== void 0 && (e22.x = t24), e22.i = true, n6 = e22.p, _6(t24);
  }
  function _6(t24 = {}) {
    return c6(t24, d6, { value: true }), t24;
  }
  function M4() {
    return true;
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/task.js
  var s9 = [];
  function i6() {
    var t24 = s9;
    s9 = [], l6(t24);
  }
  function e4(t24) {
    if (s9.length === 0 && !C5) {
      var r24 = s9;
      queueMicrotask(() => {
        r24 === s9 && i6();
      });
    }
    s9.push(t24);
  }
  function f7() {
    for (; s9.length > 0; )
      i6();
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/equality.js
  function u7(t24) {
    return t24 === this.v;
  }
  function e5(t24, n22) {
    return t24 != t24 ? n22 == n22 : t24 !== n22 || t24 !== null && typeof t24 == "object" || typeof t24 == "function";
  }
  function o9(t24) {
    return !e5(t24, this.v);
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/proxy.js
  function b7(f17) {
    if (typeof f17 != "object" || f17 === null || B2 in f17 || d6 in f17)
      return f17;
    const y16 = u6(f17);
    if (y16 !== v2 && y16 !== _)
      return f17;
    var s23 = /* @__PURE__ */ new Map(), w17 = p5(f17), m19 = ue(0), N13 = I4, v19 = (t24) => {
      if (I4 === N13)
        return t24();
      var e22 = n3, r24 = I4;
      Sf(null), Vf(N13);
      var n22 = t24();
      return Sf(e22), Vf(r24), n22;
    };
    return w17 && s23.set("length", ue(
      /** @type {any[]} */
      f17.length
    )), new Proxy(
      /** @type {any} */
      f17,
      {
        defineProperty(t24, e22, r24) {
          (!("value" in r24) || r24.configurable === false || r24.enumerable === false || r24.writable === false) && v3();
          var n22 = s23.get(e22);
          return n22 === void 0 ? v19(() => {
            var i21 = ue(r24.value);
            return s23.set(e22, i21), i21;
          }) : X(n22, r24.value, true), true;
        },
        deleteProperty(t24, e22) {
          var r24 = s23.get(e22);
          if (r24 === void 0) {
            if (e22 in t24) {
              const n22 = v19(() => ue(L2));
              s23.set(e22, n22), oe(m19);
            }
          } else
            X(r24, L2), oe(m19);
          return true;
        },
        get(t24, e22, r24) {
          if (e22 === B2)
            return f17;
          var n22 = s23.get(e22), i21 = e22 in t24;
          if (n22 === void 0 && (!i21 || s4(t24, e22)?.writable) && (n22 = v19(() => {
            var o32 = b7(i21 ? t24[e22] : L2), c25 = ue(o32);
            return c25;
          }), s23.set(e22, n22)), n22 !== void 0) {
            var a25 = Pf(n22);
            return a25 === L2 ? void 0 : a25;
          }
          return Reflect.get(t24, e22, r24);
        },
        getOwnPropertyDescriptor(t24, e22) {
          this.has?.(t24, e22);
          var r24 = Reflect.getOwnPropertyDescriptor(t24, e22), n22 = s23.get(e22);
          if (n22 !== void 0) {
            var i21 = Pf(n22);
            if (i21 === L2)
              return;
            if (r24 && "value" in r24)
              r24.value = i21;
            else
              return {
                enumerable: true,
                configurable: true,
                value: i21,
                writable: true
              };
          }
          return r24;
        },
        has(t24, e22) {
          if (e22 === B2)
            return true;
          var r24 = s23.get(e22), n22 = r24 !== void 0 && r24.v !== L2 || Reflect.has(t24, e22);
          if (r24 !== void 0 || E3 !== null && (!n22 || s4(t24, e22)?.writable)) {
            r24 === void 0 && (r24 = v19(() => {
              var a25 = n22 ? b7(t24[e22]) : L2, o32 = ue(a25);
              return o32;
            }), s23.set(e22, r24));
            var i21 = Pf(r24);
            if (i21 === L2)
              return false;
          }
          return n22;
        },
        set(t24, e22, r24, n22) {
          var i21 = s23.get(e22), a25 = e22 in t24;
          if (w17 && e22 === "length")
            for (var o32 = r24; o32 < /** @type {Source<number>} */
            i21.v; o32 += 1) {
              var c25 = s23.get(o32 + "");
              c25 !== void 0 ? X(c25, L2) : o32 in t24 && (c25 = v19(() => ue(L2)), s23.set(o32 + "", c25));
            }
          if (i21 === void 0)
            (!a25 || s4(t24, e22)?.writable) && (i21 = v19(() => ue(void 0)), X(i21, b7(r24)), s23.set(e22, i21));
          else {
            a25 = i21.v !== L2;
            var T18 = v19(() => b7(r24));
            X(i21, T18);
          }
          var I18 = Reflect.getOwnPropertyDescriptor(t24, e22);
          if (I18?.set && I18.set.call(n22, r24), !a25) {
            if (w17 && typeof e22 == "string") {
              var R12 = (
                /** @type {Source<number>} */
                s23.get("length")
              ), h22 = Number(e22);
              Number.isInteger(h22) && h22 >= R12.v && X(R12, h22 + 1);
            }
            oe(m19);
          }
          return true;
        },
        ownKeys(t24) {
          Pf(m19);
          var e22 = Reflect.ownKeys(t24).filter((i21) => {
            var a25 = s23.get(i21);
            return a25 === void 0 || a25.v !== L2;
          });
          for (var [r24, n22] of s23)
            n22.v !== L2 && !(r24 in t24) && e22.push(r24);
          return e22;
        },
        setPrototypeOf() {
          a9();
        }
      }
    );
  }
  function M5(f17) {
    try {
      if (f17 !== null && typeof f17 == "object" && B2 in f17)
        return f17[B2];
    } catch {
    }
    return f17;
  }
  function H4(f17, y16) {
    return Object.is(M5(f17), M5(y16));
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/bindings/shared.js
  function l10(t24, r24, e22, f17 = true) {
    f17 && e22();
    for (var n22 of r24)
      t24.addEventListener(n22, e22);
    wn(() => {
      for (var c25 of r24)
        t24.removeEventListener(c25, e22);
    });
  }
  function m4(t24) {
    var r24 = n3, e22 = E3;
    Sf(null), Yf(null);
    try {
      return t24();
    } finally {
      Sf(r24), Yf(e22);
    }
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/warnings.js
  function e6() {
    console.warn("derived_inert");
  }
  function t4() {
    console.warn("select_multiple_invalid_value");
  }
  function n7() {
    console.warn("svelte_boundary_reset_noop");
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/async.js
  function A6(e22, i21, t24, n22) {
    const p25 = T5;
    var o32 = e22.filter((r24) => !r24.settled), l29 = i21.map(p25);
    if (t24.length === 0 && o32.length === 0) {
      n22(l29);
      return;
    }
    var a25 = (
      /** @type {Effect} */
      E3
    ), v19 = R4(), c25 = o32.length === 1 ? o32[0].promise : o32.length > 1 ? Promise.all(o32.map((r24) => r24.promise)) : null;
    function m19(r24) {
      if ((a25.f & N2) === 0) {
        v19();
        try {
          n22([...l29, ...r24]);
        } catch (k10) {
          h7(k10, a25);
        }
        h10();
      }
    }
    var _13 = S5();
    if (t24.length === 0) {
      c25.then(() => m19([])).finally(_13);
      return;
    }
    function d24() {
      Promise.all(t24.map((r24) => ge(r24))).then(m19).catch((r24) => h7(r24, a25)).finally(_13);
    }
    c25 ? c25.then(() => {
      v19(), d24(), h10();
    }) : d24();
  }
  function R4() {
    var e22 = (
      /** @type {Effect} */
      E3
    ), i21 = n3, t24 = n6, n22 = (
      /** @type {Batch} */
      u8
    );
    return function(o32 = true) {
      Yf(e22), Sf(i21), v5(t24), o32 && (e22.f & N2) === 0 && (n22?.activate(), n22?.apply());
    };
  }
  function h10(e22 = true) {
    Yf(null), Sf(null), v5(null), e22 && u8?.deactivate();
  }
  function S5() {
    var e22 = (
      /** @type {Effect} */
      E3
    ), i21 = e22.b, t24 = (
      /** @type {Batch} */
      u8
    ), n22 = !!i21?.is_rendered();
    return i21?.update_pending_count(1, t24), t24.increment(n22, e22), () => {
      i21?.update_pending_count(-1, t24), t24.decrement(n22, e22);
    };
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/status.js
  var _7 = -7169;
  function s10(t24, f17) {
    t24.f = t24.f & _7 | f17;
  }
  function A7(t24) {
    (t24.f & A3) !== 0 || t24.deps === null ? s10(t24, R3) : s10(t24, _2);
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/deriveds.js
  // @__NO_SIDE_EFFECTS__
  function T5(t24) {
    var e22 = o5 | F2;
    return E3 !== null && (E3.f |= y5), {
      ctx: n6,
      deps: null,
      effects: null,
      equals: u7,
      f: e22,
      fn: t24,
      reactions: null,
      rv: 0,
      v: (
        /** @type {V} */
        L2
      ),
      wv: 0,
      parent: E3,
      ac: null
    };
  }
  var p8 = /* @__PURE__ */ Symbol("obsolete");
  // @__NO_SIDE_EFFECTS__
  function ge(t24, e22, f17) {
    let c25 = (
      /** @type {Effect | null} */
      E3
    );
    c25 === null && n4();
    var u23 = (
      /** @type {Promise<V>} */
      /** @type {unknown} */
      void 0
    ), i21 = B3(
      /** @type {V} */
      L2
    ), x16 = !n3, _13 = /* @__PURE__ */ new Set();
    return Cn(() => {
      var o32 = (
        /** @type {Effect} */
        E3
      ), n22 = g3();
      u23 = n22.promise;
      try {
        Promise.resolve(t24()).then(n22.resolve, (r24) => {
          r24 !== U2 && n22.reject(r24);
        }).finally(h10);
      } catch (r24) {
        n22.reject(r24), h10();
      }
      var a25 = (
        /** @type {Batch} */
        u8
      );
      if (x16) {
        if ((o32.f & O3) !== 0)
          var m19 = S5();
        if (
          // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
          c25.b?.is_rendered()
        )
          a25.async_deriveds.get(o32)?.reject(p8);
        else
          for (const r24 of _13.values())
            r24.reject(p8);
        _13.add(n22), a25.async_deriveds.set(o32, n22);
      }
      const h22 = (r24, v19 = void 0) => {
        m19?.(), _13.delete(n22), v19 !== p8 && (a25.activate(), v19 ? (i21.f |= i3, Z2(i21, v19)) : ((i21.f & i3) !== 0 && (i21.f ^= i3), Z2(i21, r24)), a25.deactivate());
      };
      n22.promise.then(h22, (r24) => h22(null, r24 || "unknown"));
    }), wn(() => {
      for (const o32 of _13)
        o32.reject(p8);
    }), new Promise((o32) => {
      function n22(a25) {
        function m19() {
          a25 === u23 ? o32(i21) : n22(u23);
        }
        a25.then(m19, m19);
      }
      n22(u23);
    });
  }
  // @__NO_SIDE_EFFECTS__
  function we(t24) {
    const e22 = /* @__PURE__ */ T5(t24);
    return Bf(e22), e22;
  }
  // @__NO_SIDE_EFFECTS__
  function Re(t24) {
    const e22 = /* @__PURE__ */ T5(t24);
    return e22.equals = o9, e22;
  }
  function fe(t24) {
    var e22 = t24.effects;
    if (e22 !== null) {
      t24.effects = null;
      for (var f17 = 0; f17 < e22.length; f17 += 1)
        f8(
          /** @type {Effect} */
          e22[f17]
        );
    }
  }
  function oe2(t24) {
    var e22, f17 = E3, c25 = t24.parent;
    if (!F3 && c25 !== null && t24.v !== L2 && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
    (c25.f & (N2 | l7)) !== 0)
      return e6(), t24.v;
    Yf(c25);
    try {
      fe(t24), e22 = kf(t24);
    } finally {
      Yf(f17);
    }
    return e22;
  }
  function be(t24) {
    var e22 = oe2(t24);
    if (!t24.equals(e22) && (t24.wv = zf(), (!u8?.is_fork || t24.deps === null) && (u8 !== null ? (u8.capture(t24, e22, true), G2?.capture(t24, e22, true)) : t24.v = e22, t24.deps === null))) {
      s10(t24, R3);
      return;
    }
    F3 || (T6 !== null ? (hn() || u8?.is_fork) && T6.set(t24, e22) : A7(t24));
  }
  function Ie(t24) {
    if (t24.effects !== null)
      for (const e22 of t24.effects)
        (e22.teardown || e22.ac) && (e22.teardown?.(), e22.ac !== null && m4(() => {
          e22.ac.abort(U2), e22.ac = null;
        }), e22.fn !== null && (e22.teardown = b4), b8(e22, 0), en(e22));
  }
  function Te(t24) {
    if (t24.effects !== null)
      for (const e22 of t24.effects)
        e22.teardown && e22.fn !== null && Gf(e22);
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/sources.js
  var a11 = /* @__PURE__ */ new Set();
  var m6 = /* @__PURE__ */ new Map();
  var q = false;
  function B3(e22, t24) {
    var f17 = {
      f: 0,
      // TODO ideally we could skip this altogether, but it causes type errors
      v: e22,
      reactions: null,
      equals: u7,
      rv: 0,
      wv: 0
    };
    return f17;
  }
  // @__NO_SIDE_EFFECTS__
  function ue(e22, t24) {
    const f17 = B3(e22);
    return Bf(f17), f17;
  }
  // @__NO_SIDE_EFFECTS__
  function _e(e22, t24 = false, f17 = true) {
    const n22 = B3(e22);
    return t24 || (n22.equals = o9), n22;
  }
  function X(e22, t24, f17 = false) {
    n3 !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
    // to ensure we error if state is set inside an inspect effect
    (!a10 || (n3.f & D2) !== 0) && M4() && (n3.f & (o5 | c7 | Y | D2)) !== 0 && (v6 === null || !v6.has(e22)) && p7();
    let n22 = f17 ? b7(t24) : t24;
    return Z2(e22, n22, I5);
  }
  var r6 = null;
  var d9 = 0;
  function Z2(e22, t24, f17 = null) {
    if (!e22.equals(t24)) {
      F3 ? m6.set(e22, t24) : m6.has(e22) || m6.set(e22, e22.v);
      var n22 = Y2.ensure();
      if (n22.capture(e22, t24), (e22.f & o5) !== 0) {
        const i21 = (
          /** @type {Derived} */
          e22
        );
        (e22.f & F2) !== 0 && oe2(i21), T6 === null && A7(i21);
      }
      e22.wv = zf(), r6 = null, d9 = 0, D3(e22, F2, f17), r6 = null, E3 !== null && (E3.f & R3) !== 0 && (E3.f & (T2 | C2)) === 0 && (i7 === null ? Uf([e22]) : i7.push(e22)), !n22.is_fork && a11.size > 0 && !q && $2();
    }
    return t24;
  }
  function $2() {
    q = false;
    for (const e22 of a11) {
      (e22.f & R3) !== 0 && s10(e22, _2);
      let t24;
      try {
        t24 = j3(e22);
      } catch {
        t24 = true;
      }
      t24 && Gf(e22);
    }
    a11.clear();
  }
  function oe(e22) {
    X(e22, e22.v + 1);
  }
  function D3(e22, t24, f17) {
    var n22 = e22.reactions;
    if (n22 !== null) {
      var i21 = n22.length;
      if (d9 += i21, d9 > 1e5 && r6 === null && (r6 = /* @__PURE__ */ new Set()), r6 !== null) {
        if (r6.has(e22)) return;
        r6.add(e22);
      }
      for (var u23 = 0; u23 < i21; u23++) {
        var l29 = n22[u23], s23 = l29.f, h22 = (s23 & F2) === 0;
        if (h22 && s10(l29, t24), (s23 & D2) !== 0)
          a11.add(
            /** @type {Effect} */
            l29
          );
        else if ((s23 & o5) !== 0) {
          var k10 = (
            /** @type {Derived} */
            l29
          );
          T6?.delete(k10), D3(k10, _2, f17);
        } else if (h22) {
          var _13 = (
            /** @type {Effect} */
            l29
          );
          (s23 & c7) !== 0 && m5 !== null && m5.add(_13), f17 !== null ? f17.push(_13) : ce(_13);
        }
      }
    }
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/utils.js
  function n8(i21, o32, r24) {
    (i21.f & F2) !== 0 ? o32.add(i21) : (i21.f & _2) !== 0 && r24.add(i21), s10(i21, R3);
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/batch.js
  var A8 = null;
  var g6 = null;
  var u8 = null;
  var G2 = null;
  var T6 = null;
  var L3 = null;
  var C5 = false;
  var D4 = false;
  var N4 = null;
  var I5 = null;
  var U3 = 0;
  var ue2 = 1;
  var Y2 = class _Y {
    id = ue2++;
    /** True as soon as `#process` was called */
    #a = false;
    linked = true;
    /** @type {Batch | null} */
    #n = null;
    /** @type {Batch | null} */
    #f = null;
    /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
    async_deriveds = /* @__PURE__ */ new Map();
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    current = /* @__PURE__ */ new Map();
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    previous = /* @__PURE__ */ new Map();
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    #c = /* @__PURE__ */ new Set();
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    #d = /* @__PURE__ */ new Set();
    /**
     * The number of async effects that are currently in flight
     */
    #_ = 0;
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    #i = /* @__PURE__ */ new Map();
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    #p = null;
    /**
     * Effects that were scheduled in this batch but not yet 'resolved' into the
     * root effects that need to be flushed. Resolving — the upwards traversal that
     * marks the path to each effect on the shared effect tree (see #resolve) — is
     * deferred until the batch is processed, so that the markers are created and
     * consumed within a single traversal. Scheduling into other batches (which can
     * happen concurrently, e.g. while a batch is committed) can therefore never
     * observe (and be confused by) this batch's markers.
     * May contain duplicates — deduplication happens during resolving
     * @type {Effect[]}
     */
    #e = [];
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    #m = [];
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    #r = /* @__PURE__ */ new Set();
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    #t = /* @__PURE__ */ new Set();
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    #s = /* @__PURE__ */ new Map();
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    #v = /* @__PURE__ */ new Set();
    is_fork = false;
    #o = false;
    constructor() {
      g6 === null ? A8 = g6 = this : (g6.#f = this, this.#n = g6), g6 = this;
    }
    #g() {
      if (this.is_fork) return true;
      for (const s23 of this.#i.keys()) {
        for (var e22 = s23, t24 = false; e22.parent !== null; ) {
          if (this.#s.has(e22)) {
            t24 = true;
            break;
          }
          e22 = e22.parent;
        }
        if (!t24)
          return true;
      }
      return false;
    }
    /**
     * Add an effect to the #skipped_branches map and reset its children
     * @param {Effect} effect
     */
    skip_effect(e22) {
      this.#s.has(e22) || this.#s.set(e22, { d: [], m: [] }), this.#v.delete(e22);
    }
    /**
     * Remove an effect from the #skipped_branches map and reschedule
     * any tracked dirty/maybe_dirty child effects
     * @param {Effect} effect
     * @param {(e: Effect) => void} callback
     */
    unskip_effect(e22, t24 = (s23) => this.schedule(s23)) {
      var s23 = this.#s.get(e22);
      if (s23) {
        this.#s.delete(e22);
        for (var i21 of s23.d)
          s10(i21, F2), t24(i21);
        for (i21 of s23.m)
          s10(i21, _2), t24(i21);
      }
      this.#v.add(e22);
    }
    /**
     * Convert the effects that were scheduled in this batch into the root effects
     * that need to be traversed, marking the path to each effect (by clearing the
     * `CLEAN` flag on ancestor branches) so that the traversal can find them.
     * This happens right before traversal rather than at scheduling time, so that
     * the markers left on the (shared) effect tree are created and consumed within
     * a single traversal — scheduling into other batches can never observe them
     * @returns {Effect[]}
     */
    #E() {
      var e22 = [];
      for (const l29 of this.#e)
        if (!((l29.f & N2) !== 0 || (l29.f & (F2 | _2)) === 0)) {
          for (var t24 = l29, s23 = false; t24.parent !== null; ) {
            t24 = t24.parent;
            var i21 = t24.f;
            if ((i21 & (C2 | T2)) !== 0) {
              if ((i21 & R3) === 0) {
                s23 = true;
                break;
              }
              t24.f ^= R3;
            }
          }
          s23 || e22.push(t24);
        }
      return this.#e = [], e22;
    }
    #h() {
      this.#a = true;
      for (const r24 of this.#r)
        this.#t.delete(r24), s10(r24, F2), this.schedule(r24);
      for (const r24 of this.#t)
        s10(r24, _2), this.schedule(r24);
      this.apply();
      for (var e22 = N4 = [], t24 = [], s23 = I5 = []; this.#e.length > 0; ) {
        U3++ > 1e3 && (this.#u(), ae());
        for (const r24 of this.#E())
          try {
            this.#w(r24, e22, t24);
          } catch (c25) {
            throw J(r24), this.#g() || this.discard(), c25;
          }
      }
      if (u8 = null, s23.length > 0) {
        var i21 = _Y.ensure();
        for (const r24 of s23)
          i21.schedule(r24);
      }
      if (N4 = null, I5 = null, this.#g()) {
        this.#l(t24), this.#l(e22);
        for (const [r24, c25] of this.#s)
          Z3(r24, c25);
        s23.length > 0 && /** @type {unknown} */
        u8.#h();
        return;
      }
      const l29 = this.#y();
      if (l29) {
        this.#l(t24), this.#l(e22), l29.#k(this);
        return;
      }
      this.#r.clear(), this.#t.clear();
      for (const r24 of this.#c) r24(this);
      this.#c.clear(), G2 = this, z(t24), z(e22), G2 = null, this.#p?.resolve();
      var o32 = (
        /** @type {Batch | null} */
        /** @type {unknown} */
        u8
      );
      if (this.#_ === 0 && (this.#e.length === 0 || o32 !== null) && this.#u(), this.#e.length > 0)
        if (o32 !== null) {
          for (const r24 of this.#e)
            o32.#e.push(r24);
          this.#e = [];
        } else
          o32 = this;
      o32 !== null && (m6.clear(), o32.#h());
    }
    /**
     * Traverse the effect tree, executing effects or stashing
     * them for later execution as appropriate
     * @param {Effect} root
     * @param {Effect[]} effects
     * @param {Effect[]} render_effects
     */
    #w(e22, t24, s23) {
      e22.f ^= R3;
      for (var i21 = e22.first; i21 !== null; ) {
        var l29 = i21.f, o32 = (l29 & (T2 | C2)) !== 0, r24 = o32 && (l29 & R3) !== 0, c25 = r24 || (l29 & l7) !== 0 || this.#s.has(i21);
        if (!c25 && i21.fn !== null) {
          o32 ? i21.f ^= R3 : (l29 & t2) !== 0 ? t24.push(i21) : j3(i21) && ((l29 & c7) !== 0 && this.#t.add(i21), Gf(i21));
          var E12 = i21.first;
          if (E12 !== null) {
            i21 = E12;
            continue;
          }
        }
        for (; i21 !== null; ) {
          var R12 = i21.next;
          if (R12 !== null) {
            i21 = R12;
            break;
          }
          i21 = i21.parent;
        }
      }
    }
    #y() {
      for (var e22 = this.#n; e22 !== null; ) {
        if (!e22.is_fork) {
          for (const [t24, [, s23]] of this.current)
            if (e22.current.has(t24) && !s23)
              return e22;
        }
        e22 = e22.#n;
      }
      return null;
    }
    /**
     * @param {Batch} batch
     */
    #k(e22) {
      for (const [s23, i21] of e22.current)
        !this.previous.has(s23) && e22.previous.has(s23) && this.previous.set(s23, e22.previous.get(s23)), this.current.set(s23, i21);
      for (const [s23, i21] of e22.async_deriveds) {
        const l29 = this.async_deriveds.get(s23);
        l29 && i21.promise.then(l29.resolve).catch(l29.reject);
      }
      e22.async_deriveds.clear(), this.transfer_effects(e22.#r, e22.#t);
      const t24 = (s23) => {
        var i21 = s23.reactions;
        if (i21 !== null && !((s23.f & o5) !== 0 && (s23.f & (F2 | _2)) === 0))
          for (const r24 of i21) {
            var l29 = r24.f;
            if ((l29 & o5) !== 0)
              t24(
                /** @type {Derived} */
                r24
              );
            else {
              var o32 = (
                /** @type {Effect} */
                r24
              );
              l29 & (Y | c7) && !this.async_deriveds.has(o32) && (this.#t.delete(o32), s10(o32, F2), this.schedule(o32));
            }
          }
      };
      for (const s23 of this.current.keys())
        t24(s23);
      this.oncommit(() => e22.discard()), e22.#u(), u8 = this, this.#h();
    }
    /**
     * @param {Effect[]} effects
     */
    #l(e22) {
      for (var t24 = 0; t24 < e22.length; t24 += 1)
        n8(e22[t24], this.#r, this.#t);
    }
    /**
     * Associate a change to a given source with the current
     * batch, noting its previous and current values
     * @param {Value} source
     * @param {any} value
     * @param {boolean} [is_derived]
     */
    capture(e22, t24, s23 = false) {
      e22.v !== L2 && !this.previous.has(e22) && this.previous.set(e22, e22.v), (e22.f & i3) === 0 && (this.current.set(e22, [t24, s23]), T6?.set(e22, t24)), this.is_fork || (e22.v = t24);
    }
    activate() {
      u8 = this;
    }
    deactivate() {
      u8 = null, T6 = null;
    }
    flush() {
      try {
        D4 = true, u8 = this, this.#h();
      } finally {
        U3 = 0, L3 = null, N4 = null, I5 = null, D4 = false, u8 = null, T6 = null, m6.clear();
      }
    }
    discard() {
      for (const e22 of this.#d) e22(this);
      this.#d.clear();
      for (const e22 of this.async_deriveds.values())
        e22.reject(p8);
      this.#u(), this.#p?.resolve();
    }
    /**
     * @param {Effect} effect
     */
    register_created_effect(e22) {
      this.#m.push(e22);
    }
    #b() {
      for (let f17 = A8; f17 !== null; f17 = f17.#f) {
        var e22 = f17.id < this.id, t24 = [];
        for (const [h22, [a25, d24]] of this.current) {
          if (f17.current.has(h22)) {
            var s23 = (
              /** @type {[any, boolean]} */
              f17.current.get(h22)[0]
            );
            if (e22 && a25 !== s23)
              f17.current.set(h22, [a25, d24]);
            else
              continue;
          }
          t24.push(h22);
        }
        if (e22)
          for (const [h22, a25] of this.async_deriveds) {
            const d24 = f17.async_deriveds.get(h22);
            d24 && a25.promise.then(d24.resolve).catch(d24.reject);
          }
        var i21 = [...f17.current.keys()].filter(
          (h22) => !/** @type {[any, boolean]} */
          f17.current.get(h22)[1]
        );
        if (!(!f17.#a || i21.length === 0)) {
          var l29 = i21.filter((h22) => !this.current.has(h22));
          if (l29.length === 0)
            e22 && f17.discard();
          else if (t24.length > 0) {
            if (e22)
              for (const h22 of this.#v)
                f17.unskip_effect(h22, (a25) => {
                  (a25.f & (c7 | Y)) !== 0 ? f17.schedule(a25) : f17.#l([a25]);
                });
            f17.activate();
            var o32 = /* @__PURE__ */ new Set(), r24 = /* @__PURE__ */ new Map();
            for (var c25 of t24)
              K2(c25, l29, o32, r24);
            r24 = /* @__PURE__ */ new Map();
            var E12 = [...f17.current].filter(([h22, a25]) => {
              const d24 = this.current.get(h22);
              return d24 ? d24[0] !== a25[0] || d24[1] !== a25[1] : true;
            }).map(([h22]) => h22);
            if (E12.length > 0)
              for (const h22 of this.#m)
                (h22.f & (N2 | l7 | D2)) === 0 && j4(h22, E12, r24) && ((h22.f & (Y | c7)) !== 0 ? (s10(h22, F2), f17.schedule(h22)) : f17.#r.add(h22));
            if (f17.#e.length > 0 && !f17.#o) {
              f17.apply();
              for (var R12 of f17.#E())
                f17.#w(R12, [], []);
            }
            f17.deactivate();
          }
        }
      }
    }
    /**
     * @param {boolean} blocking
     * @param {Effect} effect
     */
    increment(e22, t24) {
      if (this.#_ += 1, e22) {
        let s23 = this.#i.get(t24) ?? 0;
        this.#i.set(t24, s23 + 1);
      }
    }
    /**
     * @param {boolean} blocking
     * @param {Effect} effect
     */
    decrement(e22, t24) {
      if (this.#_ -= 1, e22) {
        let s23 = this.#i.get(t24) ?? 0;
        s23 === 1 ? this.#i.delete(t24) : this.#i.set(t24, s23 - 1);
      }
      this.#o || (this.#o = true, e4(() => {
        this.#o = false, this.linked && this.flush();
      }));
    }
    /**
     * @param {Set<Effect>} dirty_effects
     * @param {Set<Effect>} maybe_dirty_effects
     */
    transfer_effects(e22, t24) {
      for (const s23 of e22)
        this.#r.add(s23);
      for (const s23 of t24)
        this.#t.add(s23);
      e22.clear(), t24.clear();
    }
    /** @param {(batch: Batch) => void} fn */
    oncommit(e22) {
      this.#c.add(e22);
    }
    /** @param {(batch: Batch) => void} fn */
    ondiscard(e22) {
      this.#d.add(e22);
    }
    settled() {
      return (this.#p ??= g3()).promise;
    }
    static ensure() {
      if (u8 === null) {
        const e22 = u8 = new _Y();
        !D4 && !C5 && e4(() => {
          e22.#a || e22.flush();
        });
      }
      return u8;
    }
    apply() {
      {
        T6 = null;
        return;
      }
    }
    /**
     *
     * @param {Effect} effect
     */
    schedule(e22) {
      if (L3 = e22, e22.b?.is_pending && (e22.f & (t2 | n2 | s5)) !== 0 && (e22.f & O3) === 0) {
        e22.b.defer_effect(e22);
        return;
      }
      this.#e.push(e22);
    }
    #u() {
      if (this.linked) {
        var e22 = this.#n, t24 = this.#f;
        e22 === null ? A8 = t24 : e22.#f = t24, t24 === null ? g6 = e22 : t24.#n = e22, this.linked = false;
      }
    }
  };
  function Fe(n22) {
    var e22 = C5;
    C5 = true;
    try {
      for (var t24; ; ) {
        if (f7(), u8 === null)
          return (
            /** @type {T} */
            t24
          );
        u8.flush();
      }
    } finally {
      C5 = e22;
    }
  }
  function ae() {
    try {
      f5();
    } catch (n22) {
      h7(n22, L3);
    }
  }
  var m5 = null;
  function z(n22) {
    var e22 = n22.length;
    if (e22 !== 0) {
      for (var t24 = 0; t24 < e22; ) {
        var s23 = n22[t24++];
        if ((s23.f & (N2 | l7)) === 0 && j3(s23) && (m5 = /* @__PURE__ */ new Set(), Gf(s23), s23.deps === null && s23.first === null && s23.nodes === null && s23.teardown === null && s23.ac === null && on(s23), m5?.size > 0)) {
          m6.clear();
          for (const i21 of m5) {
            if ((i21.f & (N2 | l7)) !== 0) continue;
            const l29 = [i21];
            let o32 = i21.parent;
            for (; o32 !== null; )
              m5.has(o32) && (m5.delete(o32), l29.push(o32)), o32 = o32.parent;
            for (let r24 = l29.length - 1; r24 >= 0; r24--) {
              const c25 = l29[r24];
              (c25.f & (N2 | l7)) === 0 && Gf(c25);
            }
          }
          m5.clear();
        }
      }
      m5 = null;
    }
  }
  function K2(n22, e22, t24, s23) {
    if (!t24.has(n22) && (t24.add(n22), n22.reactions !== null))
      for (const i21 of n22.reactions) {
        const l29 = i21.f;
        (l29 & o5) !== 0 ? K2(
          /** @type {Derived} */
          i21,
          e22,
          t24,
          s23
        ) : (l29 & (Y | c7)) !== 0 && (l29 & F2) === 0 && j4(i21, e22, s23) && (s10(i21, F2), ce(
          /** @type {Effect} */
          i21
        ));
      }
  }
  function j4(n22, e22, t24) {
    const s23 = t24.get(n22);
    if (s23 !== void 0) return s23;
    if (n22.deps !== null)
      for (const i21 of n22.deps) {
        if (i2.call(e22, i21))
          return true;
        if ((i21.f & o5) !== 0 && j4(
          /** @type {Derived} */
          i21,
          e22,
          t24
        ))
          return t24.set(
            /** @type {Derived} */
            i21,
            true
          ), true;
      }
    return t24.set(n22, false), false;
  }
  function ce(n22) {
    u8.schedule(n22);
  }
  function Z3(n22, e22) {
    if (!((n22.f & T2) !== 0 && (n22.f & R3) !== 0)) {
      (n22.f & F2) !== 0 ? e22.d.push(n22) : (n22.f & _2) !== 0 && e22.m.push(n22), s10(n22, R3);
      for (var t24 = n22.first; t24 !== null; )
        Z3(t24, e22), t24 = t24.next;
    }
  }
  function J(n22) {
    s10(n22, R3);
    for (var e22 = n22.first; e22 !== null; )
      J(e22), e22 = e22.next;
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/effects.js
  function $3(n22) {
    E3 === null && (n3 === null && s6(), d7()), F3 && _3();
  }
  function nn(n22, t24) {
    var r24 = t24.last;
    r24 === null ? t24.last = t24.first = n22 : (r24.next = n22, n22.prev = r24, t24.last = n22);
  }
  function o10(n22, t24) {
    var r24 = E3;
    r24 !== null && (r24.f & l7) !== 0 && (n22 |= l7);
    var l29 = {
      ctx: n6,
      deps: null,
      nodes: null,
      f: n22 | F2 | A3,
      first: null,
      fn: t24,
      last: null,
      next: null,
      parent: r24,
      b: r24 && r24.b,
      prev: null,
      teardown: null,
      wv: 0,
      ac: null
    };
    u8?.register_created_effect(l29);
    var e22 = l29;
    if ((n22 & t2) !== 0)
      N4 !== null ? N4.push(l29) : Y2.ensure().schedule(l29);
    else if (t24 !== null) {
      try {
        Gf(l29);
      } catch (u23) {
        throw f8(l29), u23;
      }
      e22.deps === null && e22.teardown === null && e22.nodes === null && e22.first === e22.last && // either `null`, or a singular child
      (e22.f & y5) === 0 && (e22 = e22.first, (n22 & c7) !== 0 && (n22 & r4) !== 0 && e22 !== null && (e22.f |= r4));
    }
    if (e22 !== null && (e22.parent = r24, r24 !== null && nn(e22, r24), n3 !== null && (n3.f & o5) !== 0 && (n22 & C2) === 0)) {
      var i21 = (
        /** @type {Derived} */
        n3
      );
      (i21.effects ??= []).push(e22);
    }
    return l29;
  }
  function hn() {
    return n3 !== null && !a10;
  }
  function wn(n22) {
    const t24 = o10(n2, null);
    return s10(t24, R3), t24.teardown = n22, t24;
  }
  function Fn(n22) {
    $3();
    var t24 = (
      /** @type {Effect} */
      E3.f
    ), r24 = !n3 && (t24 & T2) !== 0 && n6 !== null && !n6.i;
    if (r24) {
      var l29 = (
        /** @type {ComponentContext} */
        n6
      );
      (l29.e ??= []).push(n22);
    } else
      return rn(n22);
  }
  function rn(n22) {
    return o10(t2 | I2, n22);
  }
  function Tn(n22) {
    Y2.ensure();
    const t24 = o10(C2 | y5, n22);
    return (r24 = {}) => new Promise((l29) => {
      r24.outro ? un(t24, () => {
        f8(t24), l29(void 0);
      }) : (f8(t24), l29(void 0));
    });
  }
  function xn(n22) {
    return o10(t2, n22);
  }
  function Cn(n22) {
    return o10(Y | y5, n22);
  }
  function Rn(n22, t24 = 0) {
    return o10(n2 | t24, n22);
  }
  function gn(n22, t24 = [], r24 = [], l29 = []) {
    A6(l29, t24, r24, (e22) => {
      o10(n2, () => {
        n22(...e22.map(Pf));
      });
    });
  }
  function Dn(n22, t24 = 0) {
    var r24 = o10(c7 | t24, n22);
    return r24;
  }
  function Nn(n22, t24 = 0) {
    var r24 = o10(s5 | t24, n22);
    return r24;
  }
  function bn(n22) {
    return o10(T2 | y5, n22);
  }
  function tn(n22) {
    var t24 = n22.teardown;
    if (t24 !== null) {
      const r24 = F3, l29 = n3;
      Lf(true), Sf(null);
      try {
        t24.call(null);
      } catch (e22) {
        h7(e22, n22.parent);
      } finally {
        Lf(r24), Sf(l29);
      }
    }
  }
  function en(n22, t24 = false) {
    var r24 = n22.first;
    for (n22.first = n22.last = null; r24 !== null; ) {
      const e22 = r24.ac;
      e22 !== null && m4(() => {
        e22.abort(U2);
      });
      var l29 = r24.next;
      (r24.f & C2) !== 0 ? r24.parent = null : f8(r24, t24), r24 = l29;
    }
  }
  function An(n22) {
    for (var t24 = n22.first; t24 !== null; ) {
      var r24 = t24.next;
      (t24.f & T2) === 0 && f8(t24), t24 = r24;
    }
  }
  function f8(n22, t24 = true) {
    var r24 = false;
    (t24 || (n22.f & m3) !== 0) && n22.nodes !== null && n22.nodes.end !== null && (ln(
      n22.nodes.start,
      /** @type {TemplateNode} */
      n22.nodes.end
    ), r24 = true), n22.f |= a8, en(n22, t24 && !r24), b8(n22, 0);
    var l29 = n22.nodes && n22.nodes.t;
    if (l29 !== null)
      for (const i21 of l29)
        i21.stop();
    tn(n22), n22.f ^= a8, n22.f |= N2;
    var e22 = n22.parent;
    e22 !== null && e22.first !== null && on(n22), n22.next = n22.prev = n22.teardown = n22.ctx = n22.deps = n22.fn = n22.nodes = n22.ac = n22.b = null;
  }
  function ln(n22, t24) {
    for (; n22 !== null; ) {
      var r24 = n22 === t24 ? null : c9(n22);
      n22.remove(), n22 = r24;
    }
  }
  function on(n22) {
    var t24 = n22.parent, r24 = n22.prev, l29 = n22.next;
    r24 !== null && (r24.next = l29), l29 !== null && (l29.prev = r24), t24 !== null && (t24.first === n22 && (t24.first = l29), t24.last === n22 && (t24.last = r24));
  }
  function un(n22, t24, r24 = true) {
    var l29 = [];
    n22.f |= S2, O5(n22, l29, true);
    var e22 = () => {
      r24 && f8(n22), t24 && t24();
    }, i21 = l29.length;
    if (i21 > 0) {
      var u23 = () => --i21 || e22();
      for (var c25 of l29)
        c25.out(u23);
    } else
      e22();
  }
  function O5(n22, t24, r24) {
    if ((n22.f & l7) === 0) {
      n22.f ^= l7;
      var l29 = n22.nodes && n22.nodes.t;
      if (l29 !== null)
        for (const c25 of l29)
          (c25.is_global || r24) && t24.push(c25);
      for (var e22 = n22.first; e22 !== null; ) {
        var i21 = e22.next;
        if ((e22.f & C2) === 0) {
          var u23 = (e22.f & r4) !== 0 || // If this is a branch effect without a block effect parent,
          // it means the parent block effect was pruned. In that case,
          // transparency information was transferred to the branch effect.
          (e22.f & T2) !== 0 && (n22.f & c7) !== 0;
          O5(e22, t24, u23 ? r24 : false);
        }
        e22 = i21;
      }
    }
  }
  function Sn(n22) {
    n22.f &= ~S2, k(n22, true);
  }
  function k(n22, t24) {
    if ((n22.f & S2) === 0 && (n22.f & l7) !== 0) {
      n22.f ^= l7, (n22.f & R3) === 0 && (s10(n22, F2), Y2.ensure().schedule(n22));
      for (var r24 = n22.first; r24 !== null; ) {
        var l29 = r24.next, e22 = (r24.f & r4) !== 0 || (r24.f & T2) !== 0;
        k(r24, e22 ? t24 : false), r24 = l29;
      }
      var i21 = n22.nodes && n22.nodes.t;
      if (i21 !== null)
        for (const u23 of i21)
          (u23.is_global || t24) && u23.in();
    }
  }
  function yn(n22, t24) {
    if (n22.nodes)
      for (var r24 = n22.nodes.start, l29 = n22.nodes.end; r24 !== null; ) {
        var e22 = r24 === l29 ? null : c9(r24);
        t24.append(r24), r24 = e22;
      }
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/flags/index.js
  var e7 = false;

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/runtime.js
  var C6 = false;
  var F3 = false;
  function Lf(f17) {
    F3 = f17;
  }
  var n3 = null;
  var a10 = false;
  function Sf(f17) {
    n3 = f17;
  }
  var E3 = null;
  function Yf(f17) {
    E3 = f17;
  }
  var v6 = null;
  function Bf(f17) {
    n3 !== null && ((n3.f & L) !== 0 || (n3.f & o5) !== 0) && (v6 ??= /* @__PURE__ */ new Set()).add(f17);
  }
  var o11 = null;
  var _8 = 0;
  var i7 = null;
  function Uf(f17) {
    i7 = f17;
  }
  var Z4 = 1;
  var m7 = 0;
  var I4 = m7;
  function Vf(f17) {
    I4 = f17;
  }
  function zf() {
    return ++Z4;
  }
  function j3(f17) {
    var r24 = f17.f;
    if ((r24 & F2) !== 0)
      return true;
    if ((r24 & _2) !== 0) {
      for (var l29 = (
        /** @type {Value[]} */
        f17.deps
      ), t24 = l29.length, u23 = 0; u23 < t24; u23++) {
        var e22 = l29[u23];
        if (j3(
          /** @type {Derived} */
          e22
        ) && be(
          /** @type {Derived} */
          e22
        ), e22.wv > f17.wv)
          return true;
      }
      (r24 & A3) !== 0 && // During time traveling we don't want to reset the status so that
      // traversal of the graph in the other batches still happens
      T6 === null && s10(f17, R3);
    }
    return false;
  }
  function q2(f17, r24, l29 = true) {
    var t24 = f17.reactions;
    if (t24 !== null && !(v6 !== null && v6.has(f17)))
      for (var u23 = 0; u23 < t24.length; u23++) {
        var e22 = t24[u23];
        (e22.f & o5) !== 0 ? q2(
          /** @type {Derived} */
          e22,
          r24,
          false
        ) : r24 === e22 && (l29 ? s10(e22, F2) : (e22.f & R3) !== 0 && s10(e22, _2), ce(
          /** @type {Effect} */
          e22
        ));
      }
  }
  function kf(f17) {
    var r24 = o11, l29 = _8, t24 = i7, u23 = n3, e22 = v6, s23 = n6, T18 = a10, A20 = I4, O12 = f17.f;
    o11 = /** @type {null | Value[]} */
    null, _8 = 0, i7 = null, n3 = (O12 & (T2 | C2)) === 0 ? f17 : null, v6 = null, v5(f17.ctx), a10 = false, I4 = ++m7, f17.ac !== null && (m4(() => {
      f17.ac.abort(U2);
    }), f17.ac = null);
    try {
      f17.f |= L;
      var W7 = (
        /** @type {Function} */
        f17.fn
      ), X4 = W7();
      f17.f |= O3;
      var $14 = Y3(f17);
      if (M4() && i7 !== null && !a10 && $14 !== null && (f17.f & (o5 | _2 | F2)) === 0)
        for (var d24 = 0; d24 < /** @type {Source[]} */
        i7.length; d24++)
          q2(
            i7[d24],
            /** @type {Effect} */
            f17
          );
      if (u23 !== null && u23 !== f17) {
        if (m7++, u23.deps !== null)
          for (let c25 = 0; c25 < l29; c25 += 1)
            u23.deps[c25].rv = m7;
        if (r24 !== null)
          for (const c25 of r24)
            c25.rv = m7;
        i7 !== null && (t24 === null ? t24 = i7 : t24.push(.../** @type {Source[]} */
        i7));
      }
      return (f17.f & i3) !== 0 && (f17.f ^= i3), X4;
    } catch (c25) {
      return Y3(f17), f4(c25);
    } finally {
      f17.f ^= L, o11 = r24, _8 = l29, i7 = t24, n3 = u23, v6 = e22, v5(s23), a10 = T18, I4 = A20;
    }
  }
  function Y3(f17) {
    var r24 = f17.deps, l29 = u8?.is_fork;
    if (o11 !== null) {
      var t24;
      if (l29 || b8(f17, _8), r24 !== null && _8 > 0)
        for (r24.length = _8 + o11.length, t24 = 0; t24 < o11.length; t24++)
          r24[_8 + t24] = o11[t24];
      else
        f17.deps = r24 = o11;
      if (hn() && (f17.f & A3) !== 0)
        for (t24 = _8; t24 < r24.length; t24++)
          (r24[t24].reactions ??= []).push(f17);
    } else !l29 && r24 !== null && _8 < r24.length && (b8(f17, _8), r24.length = _8);
    return r24;
  }
  function wf(f17, r24) {
    let l29 = r24.reactions;
    if (l29 !== null) {
      var t24 = a7.call(l29, f17);
      if (t24 !== -1) {
        var u23 = l29.length - 1;
        u23 === 0 ? l29 = r24.reactions = null : (l29[t24] = l29[u23], l29.pop());
      }
    }
    if (l29 === null && (r24.f & o5) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
    // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
    // allows us to skip the expensive work of disconnecting and immediately reconnecting it
    (o11 === null || !i2.call(o11, r24))) {
      var e22 = (
        /** @type {Derived} */
        r24
      );
      (e22.f & A3) !== 0 && (e22.f ^= A3), e22.v !== L2 && A7(e22), e22.ac !== null && m4(() => {
        e22.ac.abort(U2), e22.ac = null, s10(e22, F2);
      }), Ie(e22), b8(e22, 0);
    }
  }
  function b8(f17, r24) {
    var l29 = f17.deps;
    if (l29 !== null)
      for (var t24 = r24; t24 < l29.length; t24++)
        wf(f17, l29[t24]);
  }
  function Gf(f17) {
    var r24 = f17.f;
    if ((r24 & N2) === 0) {
      s10(f17, R3);
      var l29 = E3, t24 = C6;
      E3 = f17, C6 = (r24 & (T2 | C2)) === 0;
      try {
        (r24 & (c7 | s5)) !== 0 ? An(f17) : en(f17), tn(f17);
        var u23 = kf(f17);
        f17.teardown = typeof u23 == "function" ? u23 : null, f17.wv = Z4;
        var e22;
        a6 && e7 && (f17.f & F2) !== 0 && f17.deps;
      } finally {
        C6 = t24, E3 = l29;
      }
    }
  }
  async function Mf() {
    await Promise.resolve(), Fe();
  }
  function Pf(f17) {
    var r24 = f17.f, l29 = (r24 & o5) !== 0;
    if (n3 !== null && !a10) {
      var t24 = E3 !== null && (E3.f & N2) !== 0;
      if (!t24 && (v6 === null || !v6.has(f17))) {
        var u23 = n3.deps;
        if ((n3.f & L) !== 0)
          f17.rv < m7 && (f17.rv = m7, o11 === null && u23 !== null && u23[_8] === f17 ? _8++ : o11 === null ? o11 = [f17] : o11.push(f17));
        else {
          n3.deps ??= [], i2.call(n3.deps, f17) || n3.deps.push(f17);
          var e22 = f17.reactions;
          e22 === null ? f17.reactions = [n3] : i2.call(e22, n3) || e22.push(n3);
        }
      }
    }
    if (F3 && m6.has(f17))
      return m6.get(f17);
    if (l29) {
      var s23 = (
        /** @type {Derived} */
        f17
      );
      if (F3) {
        var T18 = s23.v;
        return ((s23.f & R3) === 0 && s23.reactions !== null || Q(s23)) && (T18 = oe2(s23)), m6.set(s23, T18), T18;
      }
      var A20 = (s23.f & A3) === 0 && !a10 && n3 !== null && (C6 || (n3.f & A3) !== 0), O12 = (s23.f & O3) === 0;
      j3(s23) && (A20 && (s23.f |= A3), be(s23)), A20 && !O12 && (Te(s23), J2(s23));
    }
    if (T6?.has(f17))
      return T6.get(f17);
    if ((f17.f & i3) !== 0)
      throw f17.v;
    return f17.v;
  }
  function J2(f17) {
    if (f17.f |= A3, f17.deps !== null)
      for (const r24 of f17.deps)
        (r24.reactions ??= []).push(f17), (r24.f & o5) !== 0 && (r24.f & A3) === 0 && (Te(
          /** @type {Derived} */
          r24
        ), J2(
          /** @type {Derived} */
          r24
        ));
  }
  function Q(f17) {
    if (f17.v === L2) return true;
    if (f17.deps === null) return false;
    for (const r24 of f17.deps)
      if (m6.has(r24) || (r24.f & o5) !== 0 && Q(
        /** @type {Derived} */
        r24
      ))
        return true;
    return false;
  }
  function Hf(f17) {
    var r24 = a10;
    try {
      return a10 = true, f17();
    } finally {
      a10 = r24;
    }
  }

  // node_modules/filepond/esm/vendor/svelte/src/index-client.js
  function c10(o32) {
    n6 === null && o8(), Fn(() => {
      const t24 = Hf(o32);
      if (typeof t24 == "function") return (
        /** @type {() => void} */
        t24
      );
    });
  }
  function l11(o32) {
    n6 === null && o8(), c10(() => () => Hf(o32));
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/events.js
  var o12 = /* @__PURE__ */ Symbol("events");
  var S6 = /* @__PURE__ */ new Set();
  var q3 = /* @__PURE__ */ new Set();
  function x3(e22, t24, i21, n22 = {}) {
    function a25(r24) {
      if (n22.capture || B4.call(t24, r24), !r24.cancelBubble)
        return m4(() => i21?.call(this, r24));
    }
    return e22.startsWith("pointer") || e22.startsWith("touch") || e22 === "wheel" ? (a25.__removed = false, e4(() => {
      a25.__removed || t24.addEventListener(e22, a25, n22);
    })) : t24.addEventListener(e22, a25, n22), a25;
  }
  function j5(e22, t24, i21, n22, a25) {
    var r24 = { capture: n22, passive: a25 }, l29 = x3(e22, t24, i21, r24);
    (t24 === document.body || // @ts-ignore
    t24 === window || // @ts-ignore
    t24 === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
    t24 instanceof HTMLMediaElement) && wn(() => {
      l29.__removed = true, t24.removeEventListener(e22, l29, r24);
    });
  }
  function z2(e22, t24, i21) {
    (t24[o12] ??= {})[e22] = i21;
  }
  function A9(e22) {
    for (var t24 = 0; t24 < e22.length; t24++)
      S6.add(e22[t24]);
    for (var i21 of q3)
      i21(e22);
  }
  var s11 = null;
  var _9 = false;
  function B4(e22) {
    var t24 = this, i21 = (
      /** @type {Node} */
      t24.ownerDocument
    ), n22 = e22.type, a25 = e22.composedPath?.() || [], r24 = (
      /** @type {null | Element} */
      a25[0] || e22.target
    );
    s11 = e22, _9 || (_9 = true, setTimeout(() => {
      _9 = false, s11 = null;
    }));
    var l29 = 0, d24 = s11 === e22 && e22[o12];
    if (d24) {
      var u23 = a25.indexOf(d24);
      if (u23 !== -1 && (t24 === document || t24 === /** @type {any} */
      window)) {
        e22[o12] = t24;
        return;
      }
      var p25 = a25.indexOf(t24);
      if (p25 === -1)
        return;
      u23 <= p25 && (l29 = u23);
    }
    if (r24 = /** @type {Element} */
    a25[l29] || e22.target, r24 !== t24) {
      c6(e22, "currentTarget", {
        configurable: true,
        get() {
          return r24 || i21;
        }
      });
      var b20 = n3, w17 = E3;
      Sf(null), Yf(null);
      try {
        for (var c25, v19 = []; r24 !== null && r24 !== t24; ) {
          try {
            var h22 = r24[o12]?.[n22];
            h22 != null && (!/** @type {any} */
            r24.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e22.target === r24) && h22.call(r24, e22);
          } catch (f17) {
            c25 ? v19.push(f17) : c25 = f17;
          }
          if (e22.cancelBubble) break;
          l29++, r24 = l29 < a25.length ? (
            /** @type {Element} */
            a25[l29]
          ) : null;
        }
        if (c25) {
          for (let f17 of v19)
            queueMicrotask(() => {
              throw f17;
            });
          throw c25;
        }
      } finally {
        e22[o12] = t24, delete e22.currentTarget, Sf(b20), Yf(w17);
      }
    }
  }

  // node_modules/filepond/esm/vendor/svelte/src/utils.js
  function u9(e22) {
    return e22.endsWith("capture") && e22 !== "gotpointercapture" && e22 !== "lostpointercapture";
  }
  var t5 = [
    "beforeinput",
    "click",
    "change",
    "dblclick",
    "contextmenu",
    "focusin",
    "focusout",
    "input",
    "keydown",
    "keyup",
    "mousedown",
    "mousemove",
    "mouseout",
    "mouseover",
    "mouseup",
    "pointerdown",
    "pointermove",
    "pointerout",
    "pointerover",
    "pointerup",
    "touchend",
    "touchmove",
    "touchstart"
  ];
  function c11(e22) {
    return t5.includes(e22);
  }
  var o13 = {
    // no `class: 'className'` because we handle that separately
    formnovalidate: "formNoValidate",
    ismap: "isMap",
    nomodule: "noModule",
    playsinline: "playsInline",
    readonly: "readOnly",
    defaultvalue: "defaultValue",
    defaultchecked: "defaultChecked",
    srcobject: "srcObject",
    novalidate: "noValidate",
    allowfullscreen: "allowFullscreen",
    disablepictureinpicture: "disablePictureInPicture",
    disableremoteplayback: "disableRemotePlayback"
  };
  function i8(e22) {
    return e22 = e22.toLowerCase(), o13[e22] ?? e22;
  }
  var n9 = ["touchstart", "touchmove"];
  function r7(e22) {
    return n9.includes(e22);
  }

  // node_modules/filepond/esm/vendor/svelte/src/reactivity/create-subscriber.js
  function d10(o32) {
    let r24 = 0, e22 = B3(0), t24;
    return () => {
      hn() && (Pf(e22), Rn(() => (r24 === 0 && (t24 = Hf(() => o32(() => oe(e22)))), r24 += 1, () => {
        e4(() => {
          r24 -= 1, r24 === 0 && (t24?.(), t24 = void 0, oe(e22));
        });
      })));
    };
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/blocks/boundary.js
  var q4 = r4 | y5;
  function Q2(p25, t24, e22, r24) {
    new P4(p25, t24, e22, r24);
  }
  var P4 = class {
    /** @type {Boundary | null} */
    parent;
    is_pending = false;
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    transform_error;
    /** @type {TemplateNode} */
    #s;
    /** @type {TemplateNode | null} */
    #k = null;
    /** @type {BoundaryProps} */
    #n;
    /** @type {((anchor: Node) => void)} */
    #a;
    /** @type {Effect} */
    #t;
    /** @type {Effect | null} */
    #i = null;
    /** @type {Effect | null} */
    #e = null;
    /** @type {Effect | null} */
    #r = null;
    /** @type {DocumentFragment | null} */
    #h = null;
    #c = 0;
    #f = 0;
    #l = false;
    /** @type {Set<Effect>} */
    #p = /* @__PURE__ */ new Set();
    /** @type {Set<Effect>} */
    #d = /* @__PURE__ */ new Set();
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    #o = null;
    #b = d10(() => (this.#o = B3(this.#c), () => {
      this.#o = null;
    }));
    /**
     * @param {TemplateNode} node
     * @param {BoundaryProps} props
     * @param {((anchor: Node) => void)} children
     * @param {((error: unknown) => unknown) | undefined} [transform_error]
     */
    constructor(t24, e22, r24, i21) {
      this.#s = t24, this.#n = e22, this.#a = (s23) => {
        var n22 = (
          /** @type {Effect} */
          E3
        );
        n22.b = this, n22.f |= e3, r24(s23);
      }, this.parent = /** @type {Effect} */
      E3.b, this.transform_error = i21 ?? this.parent?.transform_error ?? ((s23) => s23), this.#t = Dn(() => {
        this.#g();
      }, q4);
    }
    #E() {
      try {
        this.#i = bn(() => this.#a(this.#s));
      } catch (t24) {
        this.error(t24);
      }
    }
    /**
     * @param {unknown} error The deserialized error from the server's hydration comment
     */
    #F(t24) {
      const e22 = this.#n.failed, { reset: r24, invoke_onerror: i21 } = this.#m(t24);
      e4(i21), e22 && (this.#r = bn(() => {
        e22(
          this.#s,
          () => t24,
          () => r24
        );
      }));
    }
    /**
     * Creates the `reset` function for a failed boundary, along with a function
     * that invokes `onerror` with it (if provided)
     * @param {unknown} error
     * @returns {{ reset: () => void, invoke_onerror: () => void }}
     */
    #m(t24) {
      var e22 = false, r24 = false;
      const i21 = () => {
        if (e22) {
          n7();
          return;
        }
        e22 = true, r24 && h8(), this.#r !== null && un(this.#r, () => {
          this.#r = null;
        }), this.#u(() => {
          this.#g();
        });
      };
      return { reset: i21, invoke_onerror: () => {
        try {
          r24 = true, this.#n.onerror?.(t24, i21), r24 = false;
        } catch (n22) {
          h7(n22, this.#t && this.#t.parent);
        }
      } };
    }
    #x() {
      const t24 = this.#n.pending;
      t24 && (this.is_pending = true, this.#e = bn(() => t24(this.#s)), e4(() => {
        var e22 = this.#h = document.createDocumentFragment(), r24 = A5(), i21 = false;
        if (e22.append(r24), this.#i = this.#u(() => {
          try {
            return bn(() => this.#a(r24));
          } catch (s23) {
            try {
              this.error(s23), i21 = true;
            } catch (n22) {
              h7(n22, this.#t.parent);
            }
            return null;
          }
        }), this.#i === null) {
          this.#h = null, i21 && this.#_(
            /** @type {Batch} */
            u8
          );
          return;
        }
        this.#f === 0 && (this.#s.before(e22), this.#h = null, un(
          /** @type {Effect} */
          this.#e,
          () => {
            this.#e = null;
          }
        ), this.#_(
          /** @type {Batch} */
          u8
        ));
      }));
    }
    #g() {
      try {
        if (this.is_pending = this.has_pending_snippet(), this.#f = 0, this.#c = 0, this.#i = bn(() => {
          this.#a(this.#s);
        }), this.#f > 0) {
          var t24 = this.#h = document.createDocumentFragment();
          yn(this.#i, t24);
          const e22 = (
            /** @type {(anchor: Node) => void} */
            this.#n.pending
          );
          this.#e = bn(() => e22(this.#s));
        } else
          this.#_(
            /** @type {Batch} */
            u8
          );
      } catch (e22) {
        this.error(e22);
      }
    }
    /**
     * @param {Batch} batch
     */
    #_(t24) {
      this.is_pending = false, t24.transfer_effects(this.#p, this.#d);
    }
    /**
     * Defer an effect inside a pending boundary until the boundary resolves
     * @param {Effect} effect
     */
    defer_effect(t24) {
      n8(t24, this.#p, this.#d);
    }
    /**
     * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
     * @returns {boolean}
     */
    is_rendered() {
      return !this.is_pending && (!this.parent || this.parent.is_rendered());
    }
    has_pending_snippet() {
      return !!this.#n.pending;
    }
    /**
     * @template T
     * @param {() => T} fn
     */
    #u(t24) {
      var e22 = E3, r24 = n3, i21 = n6;
      Yf(this.#t), Sf(this.#t), v5(this.#t.ctx);
      try {
        return Y2.ensure(), t24();
      } finally {
        Yf(e22), Sf(r24), v5(i21);
      }
    }
    /**
     * Updates the pending count associated with the currently visible pending snippet,
     * if any, such that we can replace the snippet with content once work is done
     * @param {1 | -1} d
     * @param {Batch} batch
     */
    #v(t24, e22) {
      if (!this.has_pending_snippet()) {
        this.parent && this.parent.#v(t24, e22);
        return;
      }
      this.#f += t24, this.#f === 0 && (this.#_(e22), this.#e && un(this.#e, () => {
        this.#e = null;
      }), this.#h && (this.#s.before(this.#h), this.#h = null));
    }
    /**
     * Update the source that powers `$effect.pending()` inside this boundary,
     * and controls when the current `pending` snippet (if any) is removed.
     * Do not call from inside the class
     * @param {1 | -1} d
     * @param {Batch} batch
     */
    update_pending_count(t24, e22) {
      this.#v(t24, e22), this.#c += t24, !(!this.#o || this.#l) && (this.#l = true, e4(() => {
        this.#l = false, this.#o && Z2(this.#o, this.#c);
      }));
    }
    get_effect_pending() {
      return this.#b(), Pf(
        /** @type {Source<number>} */
        this.#o
      );
    }
    /** @param {unknown} error */
    error(t24) {
      if (!this.#n.onerror && !this.#n.failed)
        throw t24;
      u8?.is_fork ? (this.#i && u8.skip_effect(this.#i), this.#e && u8.skip_effect(this.#e), this.#r && u8.skip_effect(this.#r), u8.oncommit(() => {
        this.#y(t24);
      })) : this.#y(t24);
    }
    /**
     * @param {unknown} error
     */
    #y(t24) {
      this.#i && (f8(this.#i), this.#i = null), this.#e && (f8(this.#e), this.#e = null), this.#r && (f8(this.#r), this.#r = null);
      let e22 = this.#n.failed;
      const r24 = (i21) => {
        const { reset: s23, invoke_onerror: n22 } = this.#m(i21);
        n22(), e22 && (this.#r = this.#u(() => {
          try {
            return bn(() => {
              var a25 = (
                /** @type {Effect} */
                E3
              );
              a25.b = this, a25.f |= e3, e22(
                this.#s,
                () => i21,
                () => s23
              );
            });
          } catch (a25) {
            return h7(
              a25,
              /** @type {Effect} */
              this.#t.parent
            ), null;
          }
        }));
      };
      e4(() => {
        var i21;
        try {
          i21 = this.transform_error(t24);
        } catch (s23) {
          h7(s23, this.#t && this.#t.parent);
          return;
        }
        i21 !== null && typeof i21 == "object" && typeof /** @type {any} */
        i21.then == "function" ? i21.then(
          r24,
          /** @param {unknown} e */
          (s23) => h7(s23, this.#t && this.#t.parent)
        ) : r24(i21);
      });
    }
  };

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/render.js
  var _10 = true;
  function J3(e22) {
    _10 = e22;
  }
  function K3(e22, r24) {
    var n22 = r24 == null ? "" : typeof r24 == "object" ? `${r24}` : r24;
    n22 !== /** @type {any} */
    (e22[G] ??= e22.nodeValue) && (e22[G] = n22, e22.nodeValue = `${n22}`);
  }
  function O6(e22, r24) {
    return S7(e22, r24);
  }
  var p9 = /* @__PURE__ */ new Map();
  function S7(e22, { target: r24, anchor: n22, props: c25 = {}, events: h22, context: g12, intro: y16 = true, transformError: M14 }) {
    v4();
    var s23 = void 0, b20 = Tn(() => {
      var a25 = n22 ?? r24.appendChild(A5());
      Q2(
        /** @type {TemplateNode} */
        a25,
        {
          pending: () => {
          }
        },
        (i21) => {
          C4({});
          var o32 = (
            /** @type {ComponentContext} */
            n6
          );
          g12 && (o32.c = g12), h22 && (c25.$$events = h22), _10 = y16, s23 = e22(i21, c25) || _6(), _10 = true, O4();
        },
        M14
      );
      var m19 = /* @__PURE__ */ new Set(), l29 = (i21) => {
        for (var o32 = 0; o32 < i21.length; o32++) {
          var t24 = i21[o32];
          if (!m19.has(t24)) {
            m19.add(t24);
            var f17 = r7(t24);
            for (const u23 of [r24, document]) {
              var d24 = p9.get(u23);
              d24 === void 0 && (d24 = /* @__PURE__ */ new Map(), p9.set(u23, d24));
              var w17 = d24.get(t24);
              w17 === void 0 ? (u23.addEventListener(t24, B4, { passive: f17 }), d24.set(t24, 1)) : d24.set(t24, w17 + 1);
            }
          }
        }
      };
      return l29(y4(S6)), q3.add(l29), () => {
        for (var i21 of m19)
          for (const f17 of [r24, document]) {
            var o32 = (
              /** @type {Map<string, number>} */
              p9.get(f17)
            ), t24 = (
              /** @type {number} */
              o32.get(i21)
            );
            --t24 == 0 ? (f17.removeEventListener(i21, B4), o32.delete(i21), o32.size === 0 && p9.delete(f17)) : o32.set(i21, t24);
          }
        q3.delete(l29), a25 !== n22 && a25.parentNode?.removeChild(a25);
      };
    });
    return v7.set(s23, b20), s23;
  }
  var v7 = /* @__PURE__ */ new WeakMap();
  function Q3(e22, r24) {
    const n22 = v7.get(e22);
    return n22 ? (v7.delete(e22), n22(r24)) : Promise.resolve();
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/reconciler.js
  var n10 = (
    // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
    globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
      /** @param {string} html */
      createHTML: (e22) => e22
    })
  );
  function l12(e22) {
    return (
      /** @type {string} */
      n10?.createHTML(e22) ?? e22
    );
  }
  function c12(e22) {
    var t24 = H3("template");
    return t24.innerHTML = l12(e22.replaceAll("<!>", "<!---->")), t24.content;
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/template.js
  function i9(r24, e22) {
    var t24 = (
      /** @type {Effect} */
      E3
    );
    t24.nodes === null && (t24.nodes = { start: r24, end: e22, a: null, t: null });
  }
  // @__NO_SIDE_EFFECTS__
  function A10(r24, e22) {
    var t24 = (e22 & s7) !== 0, u23 = (e22 & S3) !== 0, n22, s23 = !r24.startsWith("<!>");
    return () => {
      n22 === void 0 && (n22 = c12(s23 ? r24 : "<!>" + r24), t24 || (n22 = /** @type {TemplateNode} */
      i5(n22)));
      var a25 = (
        /** @type {TemplateNode} */
        u23 || s8 ? document.importNode(n22, true) : n22.cloneNode(true)
      );
      if (t24) {
        var v19 = (
          /** @type {TemplateNode} */
          i5(a25)
        ), f17 = (
          /** @type {TemplateNode} */
          a25.lastChild
        );
        i9(v19, f17);
      } else
        i9(a25, a25);
      return a25;
    };
  }
  // @__NO_SIDE_EFFECTS__
  function T7(r24, e22, t24 = "svg") {
    var u23 = !r24.startsWith("<!>"), n22 = (e22 & s7) !== 0, s23 = `<${t24}>${u23 ? r24 : "<!>" + r24}</${t24}>`, a25;
    return () => {
      if (!a25) {
        var v19 = (
          /** @type {DocumentFragment} */
          c12(s23)
        ), f17 = (
          /** @type {Element} */
          i5(v19)
        );
        if (n22)
          for (a25 = document.createDocumentFragment(); i5(f17); )
            a25.appendChild(
              /** @type {TemplateNode} */
              i5(f17)
            );
        else
          a25 = /** @type {Element} */
          i5(f17);
      }
      var m19 = (
        /** @type {TemplateNode} */
        a25.cloneNode(true)
      );
      if (n22) {
        var _13 = (
          /** @type {TemplateNode} */
          i5(m19)
        ), p25 = (
          /** @type {TemplateNode} */
          m19.lastChild
        );
        i9(_13, p25);
      } else
        i9(m19, m19);
      return m19;
    };
  }
  // @__NO_SIDE_EFFECTS__
  function D5(r24, e22) {
    return /* @__PURE__ */ T7(r24, e22, "svg");
  }
  function F4(r24 = "") {
    {
      var e22 = A5(r24 + "");
      return i9(e22, e22), e22;
    }
  }
  function P5() {
    var r24 = document.createDocumentFragment(), e22 = document.createComment(""), t24 = A5();
    return r24.append(e22, t24), i9(e22, t24), r24;
  }
  function $4(r24, e22) {
    r24 !== null && r24.before(
      /** @type {Node} */
      e22
    );
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/blocks/branches.js
  var w4 = class {
    /** @type {TemplateNode} */
    anchor;
    /** @type {Map<Batch, Key>} */
    #t = /* @__PURE__ */ new Map();
    /**
     * Map of keys to effects that are currently rendered in the DOM.
     * These effects are visible and actively part of the document tree.
     * Example:
     * ```
     * {#if condition}
     * 	foo
     * {:else}
     * 	bar
     * {/if}
     * ```
     * Can result in the entries `true->Effect` and `false->Effect`
     * @type {Map<Key, Effect>}
     */
    #s = /* @__PURE__ */ new Map();
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    #e = /* @__PURE__ */ new Map();
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    #i = /* @__PURE__ */ new Set();
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    #f = true;
    /**
     * @param {TemplateNode} anchor
     * @param {boolean} transition
     */
    constructor(t24, s23 = true) {
      this.anchor = t24, this.#f = s23;
    }
    /**
     * @param {Batch} batch
     */
    #r = (t24) => {
      if (this.#t.has(t24)) {
        var s23 = (
          /** @type {Key} */
          this.#t.get(t24)
        ), e22 = this.#s.get(s23);
        if (e22)
          Sn(e22), this.#i.delete(s23);
        else {
          var f17 = this.#e.get(s23);
          f17 && (Sn(f17.effect), this.#s.set(s23, f17.effect), this.#e.delete(s23), f17.fragment.lastChild.remove(), this.anchor.before(f17.fragment), e22 = f17.effect);
        }
        for (const [i21, r24] of this.#t) {
          if (this.#t.delete(i21), i21 === t24)
            break;
          const c25 = this.#e.get(r24);
          c25 && (f8(c25.effect), this.#e.delete(r24));
        }
        for (const [i21, r24] of this.#s) {
          if (i21 === s23 || this.#i.has(i21)) continue;
          const c25 = () => {
            if (Array.from(this.#t.values()).includes(i21)) {
              var o32 = document.createDocumentFragment();
              yn(r24, o32), o32.append(A5()), this.#e.set(i21, { effect: r24, fragment: o32 });
            } else
              f8(r24);
            this.#i.delete(i21), this.#s.delete(i21);
          };
          this.#f || !e22 ? (this.#i.add(i21), un(r24, c25, false)) : c25();
        }
      }
    };
    /**
     * @param {Batch} batch
     */
    #c = (t24) => {
      this.#t.delete(t24);
      const s23 = Array.from(this.#t.values());
      for (const [e22, f17] of this.#e)
        s23.includes(e22) || (f8(f17.effect), this.#e.delete(e22));
    };
    /**
     *
     * @param {any} key
     * @param {null | ((target: TemplateNode) => void)} fn
     */
    ensure(t24, s23) {
      var e22 = (
        /** @type {Batch} */
        u8
      ), f17 = w3();
      if (s23 && !this.#s.has(t24) && !this.#e.has(t24))
        if (f17) {
          var i21 = document.createDocumentFragment(), r24 = A5();
          i21.append(r24), this.#e.set(t24, {
            effect: bn(() => s23(r24)),
            fragment: i21
          });
        } else
          this.#s.set(
            t24,
            bn(() => s23(this.anchor))
          );
      if (this.#t.set(e22, t24), f17) {
        for (const [c25, h22] of this.#s)
          c25 === t24 ? e22.unskip_effect(h22) : e22.skip_effect(h22);
        for (const [c25, h22] of this.#e)
          c25 === t24 ? e22.unskip_effect(h22.effect) : e22.skip_effect(h22.effect);
        e22.oncommit(this.#r), e22.ondiscard(this.#c);
      } else
        this.#r(e22);
    }
  };

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/blocks/if.js
  function p10(o32, e22, f17 = false) {
    var c25 = new w4(o32), t24 = f17 ? r4 : 0;
    function n22(r24, a25) {
      c25.ensure(r24, a25);
    }
    Dn(() => {
      var r24 = false;
      e22((a25, i21 = 0) => {
        r24 = true, n22(i21, a25);
      }), r24 || n22(-1, null);
    }, t24);
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/attachments.js
  function d11(n22, t24) {
    var f17 = void 0, e22;
    Nn(() => {
      f17 !== (f17 = t24()) && (e22 && (f8(e22), e22 = null), f17 && (e22 = bn(() => {
        xn(() => (
          /** @type {(node: Element) => void} */
          f17(n22)
        ));
      })));
    });
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/misc.js
  function f9(o32, t24) {
    if (t24) {
      const u23 = document.body;
      o32.autofocus = true, e4(() => {
        document.activeElement === u23 && o32.focus();
      });
    }
  }

  // node_modules/filepond/esm/vendor/clsx/dist/clsx.js
  function i10(r24) {
    var f17, n22, t24 = "";
    if (typeof r24 == "string" || typeof r24 == "number") t24 += r24;
    else if (typeof r24 == "object") if (Array.isArray(r24)) {
      var o32 = r24.length;
      for (f17 = 0; f17 < o32; f17++) r24[f17] && (n22 = i10(r24[f17])) && (t24 && (t24 += " "), t24 += n22);
    } else for (n22 in r24) r24[n22] && (t24 && (t24 += " "), t24 += n22);
    return t24;
  }
  function a12() {
    for (var r24, f17, n22 = 0, t24 = "", o32 = arguments.length; n22 < o32; n22++) (r24 = arguments[n22]) && (f17 = i10(r24)) && (t24 && (t24 += " "), t24 += f17);
    return t24;
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/shared/attributes.js
  function L4(f17) {
    return typeof f17 == "object" ? a12(f17) : f17 ?? "";
  }
  var n11 = [...` 	
\r\f \v\uFEFF`];
  function $5(f17, t24, u23) {
    var r24 = f17 == null ? "" : "" + f17;
    if (u23) {
      for (var i21 of Object.keys(u23))
        if (u23[i21])
          r24 = r24 ? r24 + " " + i21 : i21;
        else if (r24.length)
          for (var h22 = i21.length, g12 = 0; (g12 = r24.indexOf(i21, g12)) >= 0; ) {
            var s23 = g12 + h22;
            (g12 === 0 || n11.includes(r24[g12 - 1])) && (s23 === r24.length || n11.includes(r24[s23])) ? r24 = (g12 === 0 ? "" : r24.substring(0, g12)) + r24.substring(s23 + 1) : g12 = s23;
          }
    }
    return r24 === "" ? null : r24;
  }
  function v8(f17, t24 = false) {
    var u23 = t24 ? " !important;" : ";", r24 = "";
    for (var i21 of Object.keys(f17)) {
      var h22 = f17[i21];
      h22 != null && h22 !== "" && (r24 += " " + i21 + ": " + h22 + u23);
    }
    return r24;
  }
  function j6(f17) {
    return f17[0] !== "-" || f17[1] !== "-" ? f17.toLowerCase() : f17;
  }
  function q5(f17, t24) {
    if (t24) {
      var u23 = "", r24, i21;
      if (Array.isArray(t24) ? (r24 = t24[0], i21 = t24[1]) : r24 = t24, f17) {
        f17 = String(f17).replaceAll(/\/\*.*?\*\//g, "").trim();
        var h22 = false, g12 = 0, s23 = false, l29 = [];
        r24 && l29.push(...Object.keys(r24).map(j6)), i21 && l29.push(...Object.keys(i21).map(j6));
        var p25 = 0, b20 = -1;
        const O12 = f17.length;
        for (var c25 = 0; c25 < O12; c25++) {
          var o32 = f17[c25];
          if (s23 ? o32 === "/" && f17[c25 - 1] === "*" && (s23 = false) : h22 ? h22 === o32 && (h22 = false) : o32 === "/" && f17[c25 + 1] === "*" ? s23 = true : o32 === '"' || o32 === "'" ? h22 = o32 : o32 === "(" ? g12++ : o32 === ")" && g12--, !s23 && h22 === false && g12 === 0) {
            if (o32 === ":" && b20 === -1)
              b20 = c25;
            else if (o32 === ";" || c25 === O12 - 1) {
              if (b20 !== -1) {
                var A20 = j6(f17.substring(p25, b20).trim());
                if (!l29.includes(A20)) {
                  o32 !== ";" && c25++;
                  var a25 = f17.substring(p25, c25).trim();
                  u23 += " " + a25 + ";";
                }
              }
              p25 = c25 + 1, b20 = -1;
            }
          }
        }
      }
      return r24 && (u23 += v8(r24)), i21 && (u23 += v8(i21, true)), u23 = u23.trim(), u23 === "" ? null : u23;
    }
    return f17 == null ? null : String(f17);
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/class.js
  function p11(r24, b20, f17, g12, t24, i21) {
    var A20 = (
      /** @type {any} */
      r24[g4]
    );
    if (A20 !== f17 || A20 === void 0) {
      var o32 = $5(f17, g12, i21);
      o32 == null ? r24.removeAttribute("class") : b20 ? r24.className = o32 : r24.setAttribute("class", o32), r24[g4] = f17;
    } else if (i21 && t24 !== i21)
      for (var u23 in i21) {
        var l29 = !!i21[u23];
        (t24 == null || l29 !== !!t24[u23]) && r24.classList.toggle(u23, l29);
      }
    return i21;
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/style.js
  function a13(r24, p25 = {}, f17, i21) {
    for (var o32 in f17) {
      var t24 = f17[o32];
      p25[o32] !== t24 && (f17[o32] == null ? r24.style.removeProperty(o32) : r24.style.setProperty(o32, t24, i21));
    }
  }
  function e8(r24, p25, f17, i21) {
    var o32 = (
      /** @type {any} */
      r24[p6]
    );
    if (o32 !== p25) {
      var t24 = q5(p25, i21);
      t24 == null ? r24.removeAttribute("style") : r24.style.cssText = t24, r24[p6] = p25;
    } else i21 && (Array.isArray(i21) ? (a13(r24, f17?.[0], i21[0]), a13(r24, f17?.[1], i21[1], "important")) : a13(r24, f17, i21));
    return i21;
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/bindings/select.js
  function b9(e22, t24) {
    t24 ? e22.hasAttribute("selected") || e22.setAttribute("selected", "") : e22.removeAttribute("selected");
  }
  function E5(e22, t24) {
    var r24 = !("__defaultValue" in e22);
    !r24 && e22.__defaultValue === t24 || (e22.__defaultValue = t24, o14(e22, !r24 || "__value" in e22));
  }
  function o14(e22, t24) {
    var r24 = e22.__defaultValue, u23 = e22.multiple, n22 = u23 ? r24 ?? [] : null;
    if (!(u23 && !p5(n22))) {
      var f17 = e22.selectedIndex, a25 = t24 && u23 ? new Set(e22.selectedOptions) : null;
      for (var i21 of e22.options) {
        var d24 = l13(i21);
        b9(
          i21,
          u23 ? (
            /** @type {any[]} */
            n22.includes(d24)
          ) : H4(d24, r24)
        );
      }
      if (t24)
        if (a25 !== null)
          for (i21 of e22.options) {
            var _13 = a25.has(i21);
            i21.selected !== _13 && (i21.selected = _13);
          }
        else e22.selectedIndex !== f17 && (e22.selectedIndex = f17);
    }
  }
  function x4(e22, t24, r24 = false) {
    if (e22.multiple) {
      if (t24 == null)
        return;
      if (!p5(t24))
        return t4();
      for (var u23 of e22.options)
        u23.selected = t24.includes(l13(u23));
      return;
    }
    for (u23 of e22.options) {
      var n22 = l13(u23);
      if (H4(n22, t24)) {
        u23.selected = true;
        return;
      }
    }
    (!r24 || t24 !== void 0) && (e22.selectedIndex = -1);
  }
  function I6(e22) {
    var t24 = new MutationObserver((r24) => {
      r24.every(h11) || ("__defaultValue" in e22 && o14(e22, false), "__value" in e22 && x4(e22, e22.__value));
    });
    t24.observe(e22, {
      // Listen to option element changes
      childList: true,
      subtree: true,
      // because of <optgroup>
      // Listen to option element value attribute changes
      // (doesn't get notified of select value changes,
      // because that property is not reflected as an attribute)
      attributes: true,
      attributeFilter: ["value"]
    }), wn(() => {
      t24.disconnect();
    });
  }
  function l13(e22) {
    return "__value" in e22 ? e22.__value : e22.value;
  }
  function h11(e22) {
    if (
      /** @type {Element} */
      e22.target.closest("selectedcontent") !== null
    )
      return true;
    if (e22.type === "childList") {
      var t24 = [...e22.addedNodes, ...e22.removedNodes];
      return t24.length > 0 && t24.every((r24) => r24.nodeName === "SELECTEDCONTENT");
    }
    return false;
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/attributes.js
  var S8 = /* @__PURE__ */ Symbol("class");
  var g7 = /* @__PURE__ */ Symbol("style");
  var H5 = /* @__PURE__ */ Symbol("is custom element");
  var $6 = /* @__PURE__ */ Symbol("is html");
  var Tt = h6 ? "input" : "INPUT";
  var bt = h6 ? "option" : "OPTION";
  var j7 = h6 ? "select" : "SELECT";
  function I7(t24, i21, e22, v19) {
    var _13 = C7(t24);
    _13[i21] !== (_13[i21] = e22) && (i21 === "loading" && (t24[M2] = e22), e22 == null ? t24.removeAttribute(i21) : typeof e22 != "string" && M6(t24).has(i21) ? t24[i21] = e22 : t24.setAttribute(i21, e22));
  }
  function Ut(t24, i21, e22) {
    var v19 = n3, _13 = E3;
    Sf(null), Yf(null);
    try {
      i21 !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
      // because during their upgrade/instantiation they might add more setters.
      // Instead, fall back to a simple "an object, then set as property" heuristic.
      (w5.has(t24.getAttribute("is") || t24.nodeName) || // customElements may not be available in browser extension contexts
      !customElements || customElements.get(t24.getAttribute("is") || t24.nodeName.toLowerCase()) ? M6(t24).has(i21) : e22 && typeof e22 == "object") ? t24[i21] = e22 : I7(t24, i21, e22 == null ? e22 : String(e22));
    } finally {
      Sf(v19), Yf(_13);
    }
  }
  function yt(t24, i21, e22, v19, _13 = false, E12 = false) {
    var c25 = C7(t24), h22 = c25[H5], O12 = !c25[$6], o32 = i21 || {}, d24 = t24.nodeName === bt, N13 = t24.nodeName === j7;
    for (var p25 in i21)
      !(p25 in e22) && p25[0] + p25[1] !== "$$" && (e22[p25] = null);
    e22.class ? e22.class = L4(e22.class) : e22[S8] && (e22.class = null), e22[g7] && (e22.style ??= null);
    var y16 = M6(t24);
    if (t24.nodeName === Tt && "type" in e22 && ("value" in e22 || "__value" in e22)) {
      var a25 = e22.type;
      (a25 !== o32.type || a25 === void 0 && t24.hasAttribute("type")) && (o32.type = a25, I7(t24, "type", a25));
    }
    for (const r24 in e22) {
      let s23 = e22[r24];
      if (d24 && r24 === "value" && s23 == null) {
        t24.value = t24.__value = "", o32[r24] = s23;
        continue;
      }
      if (r24 === "class") {
        var m19 = t24.namespaceURI === "http://www.w3.org/1999/xhtml";
        p11(t24, m19, s23, v19, i21?.[S8], e22[S8]), o32[r24] = s23, o32[S8] = e22[S8];
        continue;
      }
      if (r24 === "style") {
        e8(t24, s23, i21?.[g7], e22[g7]), o32[r24] = s23, o32[g7] = e22[g7];
        continue;
      }
      var A20 = o32[r24];
      if (!(s23 === A20 && !(s23 === void 0 && t24.hasAttribute(r24)))) {
        o32[r24] = s23;
        var T18 = r24[0] + r24[1];
        if (T18 !== "$$")
          if (T18 === "on") {
            const n22 = {}, b20 = "$$" + r24;
            let u23 = r24.slice(2);
            var l29 = c11(u23);
            if (u9(u23) && (u23 = u23.slice(0, -7), n22.capture = true), !l29 && A20) {
              if (s23 != null) continue;
              t24.removeEventListener(u23, o32[b20], n22), o32[b20] = null;
            }
            if (l29)
              z2(u23, t24, s23), A9([u23]);
            else if (s23 != null) {
              let B14 = function(Y10) {
                o32[r24].call(this, Y10);
              };
              o32[b20] = x3(u23, t24, B14, n22);
            }
          } else if (r24 === "style")
            I7(t24, r24, s23);
          else if (r24 === "autofocus")
            f9(
              /** @type {HTMLElement} */
              t24,
              !!s23
            );
          else if (!h22 && (r24 === "__value" || r24 === "value" && s23 != null))
            t24.value = t24.__value = s23;
          else if (r24 === "selected" && d24)
            b9(
              /** @type {HTMLOptionElement} */
              t24,
              s23
            );
          else {
            var f17 = r24;
            O12 || (f17 = i8(f17));
            var P15 = f17 === "defaultValue" || f17 === "defaultChecked";
            if (N13 && f17 === "defaultValue") continue;
            if (s23 == null && !h22 && !P15)
              if (c25[r24] = null, f17 === "value" || f17 === "checked") {
                let n22 = (
                  /** @type {HTMLInputElement} */
                  t24
                );
                const b20 = i21 === void 0;
                if (f17 === "value") {
                  let u23 = n22.defaultValue;
                  n22.removeAttribute(f17), n22.defaultValue = u23, n22.value = n22.__value = b20 ? u23 : null;
                } else {
                  let u23 = n22.defaultChecked;
                  n22.removeAttribute(f17), n22.defaultChecked = u23, n22.checked = b20 ? u23 : false;
                }
              } else
                t24.removeAttribute(r24);
            else P15 || (h22 || typeof s23 != "string") && y16.has(f17) ? (t24[f17] = s23, f17 in c25 && (c25[f17] = L2)) : typeof s23 != "function" && I7(t24, f17, s23);
          }
      }
    }
    return o32;
  }
  function kt(t24, i21, e22 = [], v19 = [], _13 = [], E12, c25 = false, h22 = false) {
    A6(_13, e22, v19, (O12) => {
      var o32 = void 0, d24 = {}, N13 = t24.nodeName === j7, p25 = false;
      if (Nn(() => {
        var a25 = i21(...O12.map(Pf)), m19 = yt(
          t24,
          o32,
          a25,
          E12,
          c25,
          h22
        );
        if (p25 && N13) {
          var A20 = (
            /** @type {HTMLSelectElement} */
            t24
          );
          "defaultValue" in a25 && E5(A20, a25.defaultValue), "value" in a25 && x4(A20, a25.value);
        }
        for (let l29 of Object.getOwnPropertySymbols(d24))
          a25[l29] || f8(d24[l29]);
        for (let l29 of Object.getOwnPropertySymbols(a25)) {
          var T18 = a25[l29];
          l29.description === C3 && (!o32 || T18 !== o32[l29]) && (d24[l29] && f8(d24[l29]), d24[l29] = bn(() => d11(t24, () => T18))), m19[l29] = T18;
        }
        o32 = m19;
      }), N13) {
        var y16 = (
          /** @type {HTMLSelectElement} */
          t24
        );
        xn(() => {
          var a25 = (
            /** @type {Record<string | symbol, any>} */
            o32
          );
          "defaultValue" in a25 && E5(y16, a25.defaultValue), x4(y16, a25.value, true), I6(y16);
        });
      }
      p25 = true;
    });
  }
  function C7(t24) {
    return (
      /** @type {Record<string | symbol, unknown>} **/
      /** @type {any} */
      t24[P2] ??= {
        [H5]: t24.nodeName.includes("-"),
        [$6]: t24.namespaceURI === N3
      }
    );
  }
  var w5 = /* @__PURE__ */ new Map();
  function M6(t24) {
    var i21 = t24.getAttribute("is") || t24.nodeName, e22 = w5.get(i21);
    if (e22) return e22;
    w5.set(i21, e22 = /* @__PURE__ */ new Set());
    for (var v19, _13 = t24, E12 = Element.prototype; E12 !== _13; ) {
      v19 = f3(_13);
      for (var c25 in v19)
        v19[c25].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
        c25 !== "innerHTML" && c25 !== "textContent" && c25 !== "innerText" && e22.add(c25);
      _13 = u6(_13);
    }
    return e22;
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/bindings/this.js
  function o15(r24, i21) {
    return r24 === i21 || r24?.[B2] === i21;
  }
  function Y4(r24 = _6(), i21, a25, m19) {
    var c25 = (
      /** @type {ComponentContext} */
      n6.r
    ), p25 = (
      /** @type {Effect} */
      E3
    );
    return xn(() => {
      var n22, t24;
      return Rn(() => {
        n22 = t24, t24 = [], Hf(() => {
          o15(a25(...t24), r24) || (i21(r24, ...t24), n22 && o15(a25(...n22), r24) && i21(null, ...n22));
        });
      }), () => {
        let f17 = p25;
        for (; f17 !== c25 && f17.parent !== null && f17.parent.f & a8; )
          f17 = f17.parent;
        const s23 = () => {
          t24 && o15(a25(...t24), r24) && i21(null, ...t24);
        }, d24 = f17.teardown;
        f17.teardown = () => {
          s23(), d24?.();
        };
      };
    }), r24;
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/store.js
  var i11 = false;
  function r8(e22) {
    var n22 = i11;
    try {
      return i11 = false, [e22(), i11];
    } finally {
      i11 = n22;
    }
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/reactivity/props.js
  var z3 = {
    get(r24, e22) {
      if (!r24.exclude.has(e22))
        return r24.props[e22];
    },
    set(r24, e22) {
      return false;
    },
    getOwnPropertyDescriptor(r24, e22) {
      if (!r24.exclude.has(e22) && e22 in r24.props)
        return {
          enumerable: true,
          configurable: true,
          value: r24.props[e22]
        };
    },
    has(r24, e22) {
      return r24.exclude.has(e22) ? false : e22 in r24.props;
    },
    ownKeys(r24) {
      return Reflect.ownKeys(r24.props).filter((e22) => !r24.exclude.has(e22));
    }
  };
  // @__NO_SIDE_EFFECTS__
  function k2(r24, e22, t24) {
    return new Proxy({ props: r24, exclude: e22 }, z3);
  }
  var C8 = {
    get(r24, e22) {
      let t24 = r24.props.length;
      for (; t24--; ) {
        let n22 = r24.props[t24];
        if (O2(n22) && (n22 = n22()), typeof n22 == "object" && n22 !== null && e22 in n22) return n22[e22];
      }
    },
    set(r24, e22, t24) {
      let n22 = r24.props.length;
      for (; n22--; ) {
        let i21 = r24.props[n22];
        O2(i21) && (i21 = i21());
        const u23 = s4(i21, e22);
        if (u23 && u23.set)
          return u23.set(t24), true;
      }
      return false;
    },
    getOwnPropertyDescriptor(r24, e22) {
      let t24 = r24.props.length;
      for (; t24--; ) {
        let n22 = r24.props[t24];
        if (O2(n22) && (n22 = n22()), typeof n22 == "object" && n22 !== null && e22 in n22) {
          const i21 = s4(n22, e22);
          return i21 && !i21.configurable && (i21.configurable = true), i21;
        }
      }
    },
    has(r24, e22) {
      if (e22 === B2 || e22 === H2) return false;
      for (let t24 of r24.props)
        if (O2(t24) && (t24 = t24()), t24 != null && e22 in t24) return true;
      return false;
    },
    ownKeys(r24) {
      const e22 = [];
      for (let t24 of r24.props)
        if (O2(t24) && (t24 = t24()), !!t24) {
          for (const n22 in t24)
            e22.includes(n22) || e22.push(n22);
          for (const n22 of Object.getOwnPropertySymbols(t24))
            e22.includes(n22) || e22.push(n22);
        }
      return e22;
    }
  };
  function rr(...r24) {
    return new Proxy({ props: r24 }, C8);
  }
  function er(r24, e22, t24, n22) {
    var i21 = true, u23 = (t24 & M3) !== 0, P15 = (t24 & n5) !== 0, c25 = (
      /** @type {V} */
      n22
    ), v19 = true, g12 = (
      /** @type {Derived<V> | undefined} */
      void 0
    ), S18 = () => P15 && i21 ? (g12 ??= T5(
      /** @type {() => V} */
      n22
    ), Pf(g12)) : (v19 && (v19 = false, c25 = P15 ? Hf(
      /** @type {() => V} */
      n22
    ) : (
      /** @type {V} */
      n22
    )), c25);
    let o32;
    if (u23) {
      var y16 = B2 in r24 || H2 in r24;
      o32 = s4(r24, e22)?.set ?? (y16 && e22 in r24 ? (f17) => r24[e22] = f17 : void 0);
    }
    var s23, b20 = false;
    u23 ? [s23, b20] = r8(() => (
      /** @type {V} */
      r24[e22]
    )) : s23 = /** @type {V} */
    r24[e22], s23 === void 0 && n22 !== void 0 && (s23 = S18(), o32 && (i4(), o32(s23)));
    var l29;
    if (l29 = () => {
      var f17 = (
        /** @type {V} */
        r24[e22]
      );
      return f17 === void 0 ? S18() : (v19 = true, f17);
    }, (t24 & o7) === 0)
      return l29;
    if (o32) {
      var A20 = r24.$$legacy;
      return (
        /** @type {() => V} */
        (function(f17, d24) {
          return arguments.length > 0 ? ((!d24 || A20 || b20) && o32(d24 ? l29() : f17), f17) : l29();
        })
      );
    }
    var m19 = false, p25 = ((t24 & T3) !== 0 ? T5 : Re)(() => (m19 = false, l29()));
    u23 && Pf(p25);
    var D16 = (
      /** @type {Effect} */
      E3
    );
    return (
      /** @type {() => V} */
      (function(f17, d24) {
        if (arguments.length > 0) {
          const w17 = d24 ? Pf(p25) : u23 ? b7(f17) : f17;
          return X(p25, w17), m19 = true, c25 !== void 0 && (c25 = w17), f17;
        }
        return F3 && m19 || (D16.f & N2) !== 0 ? p25.v : Pf(p25);
      })
    );
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/timing.js
  var e9 = () => performance.now();
  var o16 = {
    // don't access requestAnimationFrame eagerly outside method
    // this allows basic testing of user code without JSDOM
    // bunder will eval and remove ternary when the user's app is built
    tick: (
      /** @param {any} _ */
      ((n22) => requestAnimationFrame(n22))
    ),
    now: () => e9(),
    tasks: /* @__PURE__ */ new Set()
  };

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/loop.js
  function o17() {
    const e22 = o16.now();
    o16.tasks.forEach((t24) => {
      t24.c(e22) || (o16.tasks.delete(t24), t24.f());
    }), o16.tasks.size !== 0 && o16.tick(o17);
  }
  function a14(e22) {
    let t24;
    return o16.tasks.size === 0 && o16.tick(o17), {
      promise: new Promise((i21) => {
        o16.tasks.add(t24 = { c: e22, f: i21 });
      }),
      abort() {
        o16.tasks.delete(t24);
      }
    };
  }

  // node_modules/filepond/esm/vendor/svelte/src/motion/utils.js
  function e10(t24) {
    return Object.prototype.toString.call(t24) === "[object Date]";
  }

  // node_modules/filepond/esm/vendor/svelte/src/motion/spring.js
  function a15(r24, s23, t24, i21) {
    if (typeof t24 == "number" || e10(t24)) {
      const n22 = i21 - t24, e22 = (t24 - s23) / (r24.dt || 1 / 60), p25 = r24.opts.stiffness * n22, b20 = r24.opts.damping * e22, y16 = (p25 - b20) * r24.inv_mass, d24 = (e22 + y16) * r24.dt;
      return Math.abs(d24) < r24.opts.precision && Math.abs(n22) < r24.opts.precision ? i21 : (r24.settled = false, e10(t24) ? new Date(t24.getTime() + d24) : t24 + d24);
    } else {
      if (Array.isArray(t24))
        return t24.map(
          (n22, e22) => (
            // @ts-ignore
            a15(r24, s23[e22], t24[e22], i21[e22])
          )
        );
      if (typeof t24 == "object") {
        const n22 = {};
        for (const e22 in t24)
          n22[e22] = a15(r24, s23[e22], t24[e22], i21[e22]);
        return n22;
      } else
        throw new Error(`Cannot spring ${typeof t24} values`);
    }
  }
  var c13 = class _c {
    #e = ue(0.15);
    #r = ue(0.8);
    #n = ue(0.01);
    #t;
    #i;
    #h = (
      /** @type {T} */
      void 0
    );
    #f = 0;
    #o = 1;
    #p = 0;
    /** @type {import('../internal/client/types').Task | null} */
    #s = null;
    /** @type {ReturnType<typeof deferred> | null} */
    #m = null;
    /**
     * @param {T} value
     * @param {SpringOptions} [options]
     */
    constructor(s23, t24 = {}) {
      this.#t = ue(s23), this.#i = ue(s23), typeof t24.stiffness == "number" && (this.#e.v = m8(t24.stiffness, 0, 1)), typeof t24.damping == "number" && (this.#r.v = m8(t24.damping, 0, 1)), typeof t24.precision == "number" && (this.#n.v = t24.precision);
    }
    /**
     * Create a spring whose value is bound to the return value of `fn`. This must be called
     * inside an effect root (for example, during component initialisation).
     *
     * ```svelte
     * <script>
     * 	import { Spring } from 'svelte/motion';
     *
     * 	let { number } = $props();
     *
     * 	const spring = Spring.of(() => number);
     * <\/script>
     * ```
     * @template U
     * @param {() => U} fn
     * @param {SpringOptions} [options]
     */
    static of(s23, t24) {
      const i21 = new _c(s23(), t24);
      return Rn(() => {
        i21.set(s23());
      }), i21;
    }
    /** @param {T} value */
    #d(s23) {
      if (X(this.#i, s23), this.#t.v ??= s23, this.#h ??= this.#t.v, !this.#s) {
        this.#f = o16.now();
        var t24 = 1e3 / (this.#p * 60);
        this.#s ??= a14((i21) => {
          this.#o = Math.min(this.#o + t24, 1);
          const n22 = Math.min(i21 - this.#f, 1e3 / 30), e22 = {
            inv_mass: this.#o,
            opts: {
              stiffness: this.#e.v,
              damping: this.#r.v,
              precision: this.#n.v
            },
            settled: true,
            dt: n22 * 60 / 1e3
          };
          var p25 = a15(e22, this.#h, this.#t.v, this.#i.v);
          return this.#h = this.#t.v, this.#f = i21, X(this.#t, p25), e22.settled && (this.#s = null), !e22.settled;
        });
      }
      return this.#s.promise;
    }
    /**
     * Sets `spring.target` to `value` and returns a `Promise` that resolves if and when `spring.current` catches up to it.
     *
     * If `options.instant` is `true`, `spring.current` immediately matches `spring.target`.
     *
     * If `options.preserveMomentum` is provided, the spring will continue on its current trajectory for
     * the specified number of milliseconds. This is useful for things like 'fling' gestures.
     *
     * @param {T} value
     * @param {SpringUpdateOptions} [options]
     */
    set(s23, t24) {
      if (this.#m?.reject(new Error("Aborted")), t24?.instant || this.#t.v === void 0)
        return this.#s?.abort(), this.#s = null, X(this.#t, X(this.#i, s23)), this.#h = s23, Promise.resolve();
      t24?.preserveMomentum && (this.#o = 0, this.#p = t24.preserveMomentum);
      var i21 = this.#m = g3();
      return i21.promise.catch(b4), this.#d(s23).then(() => {
        i21 === this.#m && i21.resolve(void 0);
      }), i21.promise;
    }
    get current() {
      return Pf(this.#t);
    }
    get damping() {
      return Pf(this.#r);
    }
    set damping(s23) {
      X(this.#r, m8(s23, 0, 1));
    }
    get precision() {
      return Pf(this.#n);
    }
    set precision(s23) {
      X(this.#n, s23);
    }
    get stiffness() {
      return Pf(this.#e);
    }
    set stiffness(s23) {
      X(this.#e, m8(s23, 0, 1));
    }
    get target() {
      return Pf(this.#i);
    }
    set target(s23) {
      this.set(s23);
    }
  };
  function m8(r24, s23, t24) {
    return Math.max(s23, Math.min(t24, r24));
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/blocks/await.js
  var D6 = 0;
  var y7 = 1;
  var H6 = 2;
  function j8(I18, N13, h22, t24, s23) {
    var f17 = (
      /** @type {V} */
      L2
    ), o32 = B3(f17), i21 = B3(f17), a25 = new w4(I18);
    Dn(() => {
      var c25 = (
        /** @type {Batch} */
        u8
      ), n22 = N13(), l29 = false;
      if (j2(n22)) {
        var _13 = R4(), v19 = false;
        const r24 = (e22) => {
          if (!l29) {
            v19 = true, _13(false), u8 === c25 && c25.deactivate(), Y2.ensure();
            try {
              e22();
            } finally {
              h10(false), C5 || Fe();
            }
          }
        };
        n22.then(
          (e22) => {
            r24(() => {
              Z2(o32, e22), a25.ensure(y7, t24 && ((u23) => t24(u23, o32)));
            });
          },
          (e22) => {
            r24(() => {
              if (Z2(i21, e22), a25.ensure(H6, s23 && ((u23) => s23(u23, i21))), !s23)
                throw i21.v;
            });
          }
        ), e4(() => {
          v19 || r24(() => {
            a25.ensure(D6, h22);
          });
        });
      } else
        Z2(o32, n22), a25.ensure(y7, t24 && ((r24) => t24(r24, o32)));
      return () => {
        l29 = true;
      };
    });
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/blocks/each.js
  function Ae(e22, n22) {
    return n22;
  }
  function ve(e22, n22, o32) {
    for (var v19 = [], d24 = n22.length, l29, u23 = n22.length, c25 = 0; c25 < d24; c25++) {
      let _13 = n22[c25];
      un(
        _13,
        () => {
          if (l29) {
            if (l29.pending.delete(_13), l29.done.add(_13), l29.pending.size === 0) {
              var t24 = (
                /** @type {Set<EachOutroGroup>} */
                e22.outrogroups
              );
              D7(e22, y4(l29.done)), t24.delete(l29), t24.size === 0 && (e22.outrogroups = null);
            }
          } else
            u23 -= 1;
        },
        false
      );
    }
    if (u23 === 0) {
      var i21 = v19.length === 0 && o32 !== null && e22.pending.size === 0;
      if (i21) {
        var s23 = (
          /** @type {Element} */
          o32
        ), f17 = (
          /** @type {Element} */
          s23.parentNode
        );
        b6(f17), f17.append(s23), e22.items.clear();
      }
      D7(e22, n22, !i21);
    } else
      l29 = {
        pending: new Set(n22),
        done: /* @__PURE__ */ new Set()
      }, (e22.outrogroups ??= /* @__PURE__ */ new Set()).add(l29);
  }
  function D7(e22, n22, o32 = true) {
    var v19;
    if (e22.pending.size > 0) {
      v19 = /* @__PURE__ */ new Set();
      for (const u23 of e22.pending.values())
        for (const c25 of u23)
          v19.add(
            /** @type {EachItem} */
            e22.items.get(c25).e
          );
    }
    for (var d24 = 0; d24 < n22.length; d24++) {
      var l29 = n22[d24];
      if (v19?.has(l29)) {
        l29.f |= b5;
        const u23 = document.createDocumentFragment();
        yn(l29, u23);
      } else
        f8(n22[d24], o32);
    }
  }
  var B5;
  function Te2(e22, n22, o32, v19, d24, l29 = null) {
    var u23 = e22, c25 = /* @__PURE__ */ new Map(), i21 = (n22 & A4) !== 0;
    if (i21) {
      var s23 = (
        /** @type {Element} */
        e22
      );
      u23 = s23.appendChild(A5());
    }
    var f17 = null, _13 = Re(() => {
      var p25 = o32();
      return (
        /** @type {V[]} */
        p5(p25) ? p25 : p25 == null ? [] : y4(p25)
      );
    }), t24, E12 = /* @__PURE__ */ new Map(), w17 = true;
    function I18(p25) {
      (A20.effect.f & N2) === 0 && (A20.pending.delete(p25), A20.fallback = f17, te(A20, t24, u23, n22, v19), f17 !== null && (t24.length === 0 ? (f17.f & b5) === 0 ? Sn(f17) : (f17.f ^= b5, F5(f17, null, u23)) : un(f17, () => {
        f17 = null;
      })));
    }
    function r24(p25) {
      A20.pending.delete(p25);
    }
    var a25 = Dn(() => {
      t24 = /** @type {V[]} */
      Pf(_13);
      for (var p25 = t24.length, g12 = /* @__PURE__ */ new Set(), S18 = (
        /** @type {Batch} */
        u8
      ), k10 = w3(), h22 = 0; h22 < p25; h22 += 1) {
        var x16 = t24[h22], b20 = v19(x16, h22), m19 = w17 ? null : c25.get(b20);
        m19 ? (m19.v && Z2(m19.v, x16), m19.i && Z2(m19.i, h22), k10 && S18.unskip_effect(m19.e)) : (m19 = pe(
          c25,
          w17 ? u23 : B5 ??= A5(),
          x16,
          b20,
          h22,
          d24,
          n22,
          o32
        ), w17 || (m19.e.f |= b5), c25.set(b20, m19)), g12.add(b20);
      }
      if (p25 === 0 && l29 && !f17 && (w17 ? f17 = bn(() => l29(u23)) : (f17 = bn(() => l29(B5 ??= A5())), f17.f |= b5)), p25 > g12.size && o6(), !w17)
        if (E12.set(S18, g12), k10) {
          for (const [Y10, G10] of c25)
            g12.has(Y10) || S18.skip_effect(G10.e);
          S18.oncommit(I18), S18.ondiscard(r24);
        } else
          I18(S18);
      Pf(_13);
    }), A20 = { effect: a25, items: c25, pending: E12, outrogroups: null, fallback: f17 };
    w17 = false;
  }
  function z4(e22) {
    for (; e22 !== null && (e22.f & T2) === 0; )
      e22 = e22.next;
    return e22;
  }
  function te(e22, n22, o32, v19, d24) {
    var l29 = (v19 & _4) !== 0, u23 = n22.length, c25 = e22.items, i21 = z4(e22.effect.first), s23, f17 = null, _13, t24 = [], E12 = [], w17, I18, r24, a25;
    if (l29)
      for (a25 = 0; a25 < u23; a25 += 1)
        w17 = n22[a25], I18 = d24(w17, a25), r24 = /** @type {EachItem} */
        c25.get(I18).e, (r24.f & b5) === 0 && (r24.nodes?.a?.measure(), (_13 ??= /* @__PURE__ */ new Set()).add(r24));
    for (a25 = 0; a25 < u23; a25 += 1) {
      if (w17 = n22[a25], I18 = d24(w17, a25), r24 = /** @type {EachItem} */
      c25.get(I18).e, e22.outrogroups !== null)
        for (const m19 of e22.outrogroups)
          m19.pending.delete(r24), m19.done.delete(r24);
      if ((r24.f & l7) !== 0 && (Sn(r24), l29 && (r24.nodes?.a?.unfix(), (_13 ??= /* @__PURE__ */ new Set()).delete(r24))), (r24.f & b5) !== 0)
        if (r24.f ^= b5, r24 === i21)
          F5(r24, null, o32);
        else {
          var A20 = f17 ? f17.next : i21;
          r24 === e22.effect.last && (e22.effect.last = r24.prev), r24.prev && (r24.prev.next = r24.next), r24.next && (r24.next.prev = r24.prev), T8(e22, f17, r24), T8(e22, r24, A20), F5(r24, A20, o32), f17 = r24, t24 = [], E12 = [], i21 = z4(f17.next);
          continue;
        }
      if (r24 !== i21) {
        if (s23 !== void 0 && s23.has(r24)) {
          if (t24.length < E12.length) {
            var p25 = E12[0], g12;
            f17 = p25.prev;
            var S18 = t24[0], k10 = t24[t24.length - 1];
            for (g12 = 0; g12 < t24.length; g12 += 1)
              F5(t24[g12], p25, o32);
            for (g12 = 0; g12 < E12.length; g12 += 1)
              s23.delete(E12[g12]);
            T8(e22, S18.prev, k10.next), T8(e22, f17, S18), T8(e22, k10, p25), i21 = p25, f17 = k10, a25 -= 1, t24 = [], E12 = [];
          } else
            s23.delete(r24), F5(r24, i21, o32), T8(e22, r24.prev, r24.next), T8(e22, r24, f17 === null ? e22.effect.first : f17.next), T8(e22, f17, r24), f17 = r24;
          continue;
        }
        for (t24 = [], E12 = []; i21 !== null && i21 !== r24; )
          (s23 ??= /* @__PURE__ */ new Set()).add(i21), E12.push(i21), i21 = z4(i21.next);
        if (i21 === null)
          continue;
      }
      (r24.f & b5) === 0 && t24.push(r24), f17 = r24, i21 = z4(r24.next);
    }
    if (e22.outrogroups !== null) {
      for (const m19 of e22.outrogroups)
        m19.pending.size === 0 && (D7(e22, y4(m19.done)), e22.outrogroups?.delete(m19));
      e22.outrogroups.size === 0 && (e22.outrogroups = null);
    }
    if (i21 !== null || s23 !== void 0) {
      var h22 = [];
      if (s23 !== void 0)
        for (r24 of s23)
          (r24.f & l7) === 0 && h22.push(r24);
      for (; i21 !== null; )
        (i21.f & l7) === 0 && i21 !== e22.fallback && h22.push(i21), i21 = z4(i21.next);
      var x16 = h22.length;
      if (x16 > 0) {
        var b20 = (v19 & A4) !== 0 && u23 === 0 ? o32 : null;
        if (l29) {
          for (a25 = 0; a25 < x16; a25 += 1)
            h22[a25].nodes?.a?.measure();
          for (a25 = 0; a25 < x16; a25 += 1)
            h22[a25].nodes?.a?.fix();
        }
        ve(e22, h22, b20);
      }
    }
    l29 && e4(() => {
      if (_13 !== void 0)
        for (r24 of _13)
          r24.nodes?.a?.apply();
    });
  }
  function pe(e22, n22, o32, v19, d24, l29, u23, c25) {
    var i21 = (u23 & E4) !== 0 ? (u23 & I3) === 0 ? _e(o32, false, false) : B3(o32) : null, s23 = (u23 & t3) !== 0 ? B3(d24) : null;
    return {
      v: i21,
      i: s23,
      e: bn(() => (l29(n22, i21 ?? o32, s23 ?? d24, c25), () => {
        e22.delete(v19);
      }))
    };
  }
  function F5(e22, n22, o32) {
    if (e22.nodes)
      for (var v19 = e22.nodes.start, d24 = e22.nodes.end, l29 = n22 && (n22.f & b5) === 0 ? (
        /** @type {EffectNodes} */
        n22.nodes.start
      ) : o32; v19 !== null; ) {
        var u23 = (
          /** @type {TemplateNode} */
          c9(v19)
        );
        if (l29.before(v19), v19 === d24)
          return;
        v19 = u23;
      }
  }
  function T8(e22, n22, o32) {
    n22 === null ? e22.effect.first = o32 : n22.next = o32, o32 === null ? e22.effect.last = n22 : o32.prev = n22;
  }

  // node_modules/filepond/esm/elements/common/nodeTree.js
  function t6(n22) {
    function u23(r24) {
      if (n22) {
        const i21 = h12(n22, r24, (f17) => f17);
        return t6(i21);
      }
      return t6(void 0);
    }
    return {
      unwrap() {
        return n22;
      },
      find: u23,
      remove(r24) {
        return n22 ? (h12(n22, r24, (i21, f17) => {
          const o32 = f17.indexOf(i21);
          return f17.splice(o32, 1), i21;
        }), t6(n22)) : t6(void 0);
      },
      replace(r24, ...i21) {
        if (!n22)
          return t6(void 0);
        const f17 = i21.map(e11);
        return h12(n22, r24, (o32, p25) => {
          const g12 = p25.indexOf(o32);
          return p25.splice(g12, 1, ...f17), o32;
        }), t6(n22);
      },
      update(r24, i21) {
        if (!n22)
          return t6(void 0);
        const f17 = u23(r24);
        return !f17 || !e11(f17) ? t6(void 0) : (i21(e11(f17)), f17);
      },
      append(...r24) {
        if (n22) {
          let i21 = x5(n22);
          s12(n22, i21, y(r24));
        }
        return t6(n22);
      },
      prepend(...r24) {
        return t6(n22 ? s12(n22, 0, r24) : void 0);
      },
      insert(r24, ...i21) {
        return t6(n22 ? s12(n22, r24, i21) : void 0);
      }
    };
  }
  function e11(n22) {
    return F(n22.unwrap) ? n22.unwrap() : n22;
  }
  function x5(n22) {
    if (u(n22))
      return n22.length;
    if (u(n22.children))
      return n22.children.length;
    if (n22.if) {
      if (u(n22.if.then))
        return n22.if.then.length;
      if (u(n22.if.then.children))
        return n22.if.then.children.length;
    }
    return 0;
  }
  function s12(n22, u23, r24) {
    const i21 = r24.map(e11);
    return u(n22) ? n22.splice(u23, 0, ...i21) : l14(n22) ? Object.keys(n22.if.then).length ? n22.if.then.children ? u(n22.if.then.children) && (n22.if.then.children = h(
      // @ts-ignore
      n22.if.then.children,
      u23,
      ...i21
    )) : n22.if.then.children = i21 : n22.if.then = i21 : n22.children ? u(n22.children) && (n22.children = h(n22.children, u23, ...i21)) : n22.children = i21, i21;
  }
  function h12(n22, u23, r24) {
    if (!u(n22))
      return n22.key === u23 ? n22 : void 0;
    const i21 = [];
    for (const f17 of n22) {
      if (f17.key === u23)
        return r24(f17, n22);
      const o32 = T9(f17);
      o32.length && i21.push(o32);
    }
    for (const f17 of i21) {
      const o32 = h12(f17, u23, r24);
      if (o32)
        return o32;
    }
  }
  function T9(n22) {
    return l14(n22) ? y([n22.if.then, n22.elseif?.then, n22.else]) : N5(n22) && n22.item ? o(n22.item) : n22.children ? o(n22.children) : [];
  }
  function l14(n22) {
    return !!(n22 && h3(n22, "if"));
  }
  function I8(n22) {
    return !!n22;
  }
  function N5(n22) {
    return !!(n22 && h3(n22, "component"));
  }
  function b10(n22) {
    return !!(n22 && h3(n22, "tag"));
  }
  function F6(n22) {
    return !b10(n22) && !N5(n22) && !l14(n22);
  }

  // node_modules/filepond/esm/utils/placeholder.js
  var s13 = (o32) => o32;
  var t7 = () => {
  };

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/blocks/svelte-component.js
  function u10(r24, n22, e22) {
    var m19 = new w4(r24);
    Dn(() => {
      var o32 = n22() ?? null;
      m19.ensure(o32, o32 && ((t24) => e22(t24, o32)));
    }, r4);
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/blocks/svelte-element.js
  function k3(a25, l29, b20, t24, x16, C17) {
    var e22 = null, m19 = (
      /** @type {TemplateNode} */
      a25
    ), o32 = new w4(m19, false);
    Dn(() => {
      const r24 = l29() || null;
      var i21 = r24 === "svg" ? P3 : void 0;
      if (r24 === null) {
        o32.ensure(null, null), J3(true);
        return;
      }
      return o32.ensure(r24, (f17) => {
        if (r24) {
          if (e22 = H3(r24, i21), i9(e22, e22), t24) {
            var s23 = null, u23 = e22.appendChild(A5());
            t24(e22, u23), s23?.remove();
          }
          E3.nodes.end = e22, f17.before(e22);
        }
      }), J3(true), () => {
        r24 && J3(false);
      };
    }, r4), wn(() => {
      J3(true);
    });
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/transitions.js
  function T10(t24, r24) {
    m4(() => {
      t24.dispatchEvent(new CustomEvent(r24));
    });
  }
  function W(t24) {
    if (t24 === "float") return "cssFloat";
    if (t24 === "offset") return "cssOffset";
    if (t24.startsWith("--")) return t24;
    const r24 = t24.split("-");
    return r24.length === 1 ? r24[0] : r24[0] + r24.slice(1).map(
      /** @param {any} word */
      (o32) => o32[0].toUpperCase() + o32.slice(1)
    ).join("");
  }
  function I9(t24) {
    const r24 = {}, o32 = t24.split(";");
    for (const a25 of o32) {
      const [e22, n22] = a25.split(":");
      if (!e22 || n22 === void 0) break;
      const c25 = W(e22.trim());
      r24[c25] = n22.trim();
    }
    return r24;
  }
  var z5 = (t24) => t24;
  function rr2(t24, r24, o32, a25) {
    var e22 = (t24 & c8) !== 0, n22 = "both", c25, m19 = r24.inert, d24 = r24.style.overflow, p25, u23;
    function s23() {
      return m4(() => c25 ??= o32()(r24, a25?.() ?? /** @type {P} */
      {}, {
        direction: n22
      }));
    }
    var _13 = {
      is_global: e22,
      in() {
        r24.inert = m19, p25 = C9(
          r24,
          s23(),
          u23,
          1,
          () => {
            T10(r24, "introstart");
          },
          () => {
            T10(r24, "introend"), p25?.abort(), p25 = c25 = void 0, r24.style.overflow = d24;
          }
        );
      },
      out(l29) {
        r24.inert = true, u23 = C9(
          r24,
          s23(),
          p25,
          0,
          () => {
            T10(r24, "outrostart");
          },
          () => {
            T10(r24, "outroend"), l29?.();
          }
        );
      },
      stop: () => {
        p25?.abort(), u23?.abort();
      }
    }, i21 = (
      /** @type {Effect & { nodes: EffectNodes }} */
      E3
    );
    if ((i21.nodes.t ??= []).push(_13), _10) {
      var v19 = e22;
      if (!v19) {
        for (var f17 = (
          /** @type {Effect | null} */
          i21.parent
        ); f17 && (f17.f & r4) !== 0; )
          for (; (f17 = f17.parent) && (f17.f & c7) === 0; )
            ;
        v19 = !f17 || (f17.f & O3) !== 0;
      }
      v19 && xn(() => {
        Hf(() => _13.in());
      });
    }
  }
  function C9(t24, r24, o32, a25, e22, n22) {
    var c25 = a25 === 1, m19 = false;
    if (O2(r24)) {
      var d24;
      return e4(() => {
        if (!m19) {
          var f17 = r24({ direction: c25 ? "in" : "out" });
          d24 = C9(t24, f17, o32, a25, e22, n22);
        }
      }), {
        abort: () => {
          m19 = true, d24?.abort();
        },
        deactivate: () => d24.deactivate(),
        reset: () => d24.reset(),
        t: () => d24.t()
      };
    }
    if (o32?.deactivate(), !r24?.duration && !r24?.delay)
      return e22(), n22(), {
        abort: b4,
        deactivate: b4,
        reset: b4,
        t: () => a25
      };
    const { delay: p25 = 0, css: u23, tick: s23, easing: _13 = z5 } = r24;
    var i21, v19 = () => 1 - a25;
    return e4(() => {
      if (!m19) {
        var f17 = [];
        if (c25 && o32 === void 0 && (s23 && s23(0, 1), u23)) {
          var l29 = I9(u23(0, 1));
          f17.push(l29, l29);
        }
        i21 = t24.animate(f17, { duration: p25, fill: "forwards" }), i21.onfinish = () => {
          i21.cancel(), e22();
          var y16 = o32?.t() ?? 1 - a25;
          o32?.abort();
          var b20 = a25 - y16, w17 = (
            /** @type {number} */
            r24.duration * Math.abs(b20)
          ), N13 = [];
          if (w17 > 0) {
            var F14 = false;
            if (u23)
              for (var O12 = Math.ceil(w17 / 16.666666666666668), A20 = 0; A20 <= O12; A20 += 1) {
                var R12 = y16 + b20 * _13(A20 / O12), g12 = I9(u23(R12, 1 - R12));
                N13.push(g12), F14 ||= g12.overflow === "hidden";
              }
            F14 && (t24.style.overflow = "hidden"), v19 = () => {
              var E12 = (
                /** @type {number} */
                /** @type {globalThis.Animation} */
                i21.currentTime
              );
              return y16 + b20 * _13(E12 / w17);
            }, s23 && a14(() => {
              if (i21.playState !== "running") return false;
              var E12 = v19();
              return s23(E12, 1 - E12), true;
            });
          }
          i21 = t24.animate(N13, { duration: w17, fill: "forwards" }), i21.onfinish = () => {
            v19 = () => a25, s23?.(a25, 1 - a25), n22();
          };
        };
      }
    }), {
      abort: () => {
        m19 = true, i21 && (i21.cancel(), i21.effect = null, i21.onfinish = b4);
      },
      deactivate: () => {
        n22 = b4;
      },
      reset: () => {
        a25 === 0 && s23?.(1, 0);
      },
      t: () => v19()
    };
  }

  // node_modules/filepond/esm/elements/common/html.js
  function r9(t24, n22) {
    if (!t24)
      return null;
    const { title: e22 } = n22 ?? {};
    return `<svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">${e22 ? `<title>${e22}</title>` : ""}${t24}</svg>`;
  }

  // node_modules/filepond/esm/utils/cache.js
  var o18 = /* @__PURE__ */ new Map();
  function i12(t24, n22, a25) {
    let e22 = o18.get(t24);
    e22 || (e22 = /* @__PURE__ */ new Map(), o18.set(t24, e22));
    const s23 = n22[0];
    let c25 = e22.get(s23);
    return c25 || (c25 = t24(...n22), e22.set(s23, c25)), c25;
  }

  // node_modules/filepond/esm/elements/common/string.js
  function C10(...t24) {
    return y(t24).join(" ") || void 0;
  }
  function w6(t24) {
    return s3(
      `${t24.split("_").map((e22) => f2(e22.toLowerCase())).join("")}`
    );
  }
  function F7(t24, e22) {
    return g8(t24.substring(2, t24.length - 2), e22);
  }
  function g8(t24, e22) {
    const r24 = t24.split(".");
    for (const n22 of r24)
      if (e22 = e22[n22], b2(e22))
        return "";
    return e22;
  }
  function l15(t24, e22, r24 = {}) {
    if (o3(t24)) {
      if (!e22)
        return t24;
      const n22 = Array.from(t24.matchAll(/\{{[\.a-z]+\}}/gi));
      if (!n22.length)
        return t24;
      for (const { 0: c25 } of n22) {
        const o32 = F7(c25, e22);
        let s23 = r24[o32] ?? o32;
        if (U(o32) && h2(s23)) {
          const i21 = c25.substring(2, c25.length - 6);
          s23 = l15(
            {
              template: "{{v}}",
              variables: {
                v: {
                  context: i21,
                  // @ts-ignore
                  map: s23
                }
              }
            },
            e22,
            r24
          );
        }
        t24 = t24.replace(c25, s23);
      }
      return l15(t24, e22, r24);
    }
    if (S(t24)) {
      const { variables: n22, template: c25 } = t24, o32 = Object.entries(n22).reduce(
        (s23, [i21, u23]) => {
          let y16, f17;
          "context" in u23 && o3(u23.context) ? (y16 = u23.context, f17 = u23.map) : (y16 = i21, f17 = u23);
          const p25 = g8(y16, e22), L12 = b2(f17[p25]) ? f17.else : f17[p25];
          return s23.replace(`{{${i21}}}`, `${L12}`);
        },
        c25
      );
      return l15(o32, e22, r24);
    }
  }
  function D8(t24, e22, r24 = "") {
    return o3(t24) ? e22[t24] ?? t24 : r24;
  }
  function O7({ code: t24, subcode: e22, values: r24 }, n22) {
    const o32 = i12(w6, [e22 ?? t24]), s23 = n22[o32], i21 = !b2(s23) && (o3(s23) || S(s23));
    if (i21)
      return i21 ? l15(s23, r24, n22) : void 0;
  }
  function U4({ type: t24 }, e22, r24) {
    const n22 = t24, c25 = !b2(r24[n22]), o32 = !b2(e22[n22]);
    if (!(!c25 || !o32))
      return r9(r24[n22], {
        // Should also have title
        title: e22[n22]
      });
  }
  function k4(t24, e22, r24) {
    const n22 = Object.keys(e22);
    if (!n22.some((o32) => h3(t24, o32)))
      return t24;
    const c25 = {
      ...t24
    };
    for (const o32 of n22) {
      if (t24[o32] === void 0) continue;
      const s23 = e22[o32], i21 = t24[o32];
      c25[o32] = r24[s23][i21] ?? i21;
    }
    return c25;
  }

  // node_modules/filepond/esm/utils/bounds.js
  function f10(t24 = 0, o32 = 0, n22 = 0, u23 = 0) {
    return {
      top: t24,
      right: o32,
      bottom: n22,
      left: u23
    };
  }
  function d12(t24) {
    return {
      top: t24.y,
      right: t24.x + t24.width,
      bottom: t24.y + t24.height,
      left: t24.x
    };
  }
  function h13(t24, o32, n22, u23, i21) {
    return t24.top = o32, t24.right = n22, t24.bottom = u23, t24.left = i21, t24;
  }
  function p12(t24, o32) {
    return t24.top = o32.top, t24.right = o32.right, t24.bottom = o32.bottom, t24.left = o32.left, t24;
  }
  function l16(t24, o32) {
    return t24.top === o32.top && t24.right === o32.right && t24.bottom === o32.bottom && t24.left === o32.left;
  }
  function m9(t24, o32) {
    return t24.bottom < o32.top || t24.top > o32.bottom || t24.right < o32.left || t24.left > o32.right;
  }

  // node_modules/filepond/esm/elements/common/dom.js
  function S9(t24, e22, r24) {
    const { cacheClientRectangles: n22 = 250, searchBounds: u23 } = r24;
    let a25, f17 = Number.MAX_SAFE_INTEGER;
    if (t24.length === 1)
      return t24[0];
    let b20 = Date.now();
    for (const i21 of t24) {
      let s23;
      const o32 = d13.get(i21);
      if (o32 && b20 - o32.ts < n22 ? s23 = o32.clientRect : s23 = i21.getBoundingClientRect(), u23 && m9(s23, u23)) {
        d13.set(i21, { clientRect: s23, ts: b20 });
        continue;
      }
      const p25 = T11(s23, e22);
      p25 < f17 && (f17 = p25, a25 = i21);
    }
    return a25;
  }
  var d13 = /* @__PURE__ */ new WeakMap();
  function T11(t24, e22) {
    const r24 = Math.max(t24.x - e22.x, 0, e22.x - (t24.x + t24.width)), n22 = Math.max(t24.y - e22.y, 0, e22.y - (t24.y + t24.height));
    return Math.hypot(r24, n22);
  }
  function A11() {
    const { on: t24, pub: e22 } = o2();
    return {
      on: t24,
      suspend(r24) {
        r24.setAttribute("suspend", ""), e22("suspend", r24);
      }
    };
  }
  var c14;
  function B6() {
    return c14 || (c14 = A11()), c14;
  }
  function D9(t24) {
    return Object.entries(t24).reduce((e22, [r24, n22]) => (F(n22) && !r24.startsWith("on") || h2(n22) || u(n22) || O(n22) || b2(n22) || (e22[r24] = n22), e22), {});
  }
  function R5(t24) {
    return o3(t24) && C11.has(t24.toLowerCase());
  }
  var C11 = /* @__PURE__ */ new Set([
    "area",
    "base",
    "br",
    "col",
    "command",
    "embed",
    "hr",
    "img",
    "input",
    "keygen",
    "param",
    "source",
    "track",
    "wbr"
  ]);

  // node_modules/filepond/esm/elements/components/NodeList/Node-svelte.js
  function ct(se, e22) {
    C4(e22, true);
    const ee2 = (n22, r24 = b4) => {
      var o32 = P5(), a25 = h9(o32);
      {
        var c25 = (i21) => {
          const v19 = we(() => r24().component);
          var O12 = P5(), S18 = h9(O12);
          {
            const E12 = (d24, g12 = b4) => {
              var p25 = P5(), R12 = h9(p25);
              {
                var F14 = (b20) => {
                  {
                    let W7 = we(() => [r24().item]);
                    fe2(b20, {
                      get reduceMotion() {
                        return k10();
                      },
                      get springOptions() {
                        return e22.springOptions;
                      },
                      get propResourceMap() {
                        return e22.propResourceMap;
                      },
                      get resources() {
                        return e22.resources;
                      },
                      get context() {
                        return e22.context;
                      },
                      get beforeRenderNode() {
                        return h22();
                      },
                      get nodes() {
                        return Pf(W7);
                      },
                      get data() {
                        return g12();
                      },
                      routes: void 0
                    });
                  }
                }, D16 = (b20) => {
                  {
                    let W7 = we(() => ({ ...Pf(C17), ...g12() }));
                    fe2(b20, {
                      get reduceMotion() {
                        return k10();
                      },
                      get springOptions() {
                        return e22.springOptions;
                      },
                      get propResourceMap() {
                        return e22.propResourceMap;
                      },
                      get resources() {
                        return e22.resources;
                      },
                      get context() {
                        return e22.context;
                      },
                      get beforeRenderNode() {
                        return h22();
                      },
                      get nodes() {
                        return Pf(q12);
                      },
                      get data() {
                        return Pf(W7);
                      },
                      get routes() {
                        return _13().routes;
                      }
                    });
                  }
                };
                p10(R12, (b20) => {
                  r24().item ? b20(F14) : b20(D16, -1);
                });
              }
              $4(d24, p25);
            };
            let P15 = we(() => ({
              data: Pf(C17),
              routes: _13().routes,
              context: e22.context,
              beforeRenderNode: h22(),
              springOptions: e22.springOptions,
              reduceMotion: k10(),
              propResourceMap: e22.propResourceMap,
              resources: e22.resources
            }));
            u10(S18, () => Pf(v19), (d24, g12) => {
              Y4(
                g12(d24, rr(() => r24().props, () => r24().routes, {
                  get subNodeListProps() {
                    return Pf(P15);
                  },
                  children: E12,
                  $$slots: { default: true }
                })),
                function(p25) {
                  r24().props?.onmount?.(p25), _13().refs[r24().key] = p25;
                },
                t7
              );
            });
          }
          $4(i21, O12);
        }, u23 = (i21) => {
          var v19 = P5(), O12 = h9(v19);
          {
            var S18 = (d24) => {
              var g12 = P5(), p25 = h9(g12);
              k3(p25, () => r24().tag, false, (R12, F14) => {
                Y4(
                  R12,
                  function(D16) {
                    r24().attrs?.onconnected?.(D16), _13().refs[r24().key] = D16;
                  },
                  t7
                ), kt(R12, () => ({ ...r24().attrs, ...r24().routes }));
              }), $4(d24, g12);
            }, E12 = we(() => R5(r24().tag)), P15 = (d24) => {
              var g12 = P5(), p25 = h9(g12);
              k3(p25, () => r24().tag, false, (R12, F14) => {
                Y4(
                  R12,
                  function(x16) {
                    r24().attrs?.onconnected?.(x16), _13().refs[r24().key] = x16;
                  },
                  t7
                ), kt(R12, () => ({ ...r24().attrs, ...r24().routes }));
                var D16 = P5(), b20 = h9(D16);
                {
                  var W7 = (x16) => {
                    var ne = P5(), pe2 = h9(ne);
                    Te2(pe2, 17, () => Pf(C17).items, Ae, (_e2, Re3) => {
                      fe2(_e2, {
                        get reduceMotion() {
                          return k10();
                        },
                        get springOptions() {
                          return e22.springOptions;
                        },
                        get propResourceMap() {
                          return e22.propResourceMap;
                        },
                        get resources() {
                          return e22.resources;
                        },
                        get context() {
                          return e22.context;
                        },
                        get beforeRenderNode() {
                          return h22();
                        },
                        get nodes() {
                          return r24().item;
                        },
                        get data() {
                          return Pf(Re3);
                        },
                        get routes() {
                          return _13().routes;
                        }
                      });
                    }), $4(x16, ne);
                  }, ve2 = (x16) => {
                    fe2(x16, {
                      get reduceMotion() {
                        return k10();
                      },
                      get springOptions() {
                        return e22.springOptions;
                      },
                      get propResourceMap() {
                        return e22.propResourceMap;
                      },
                      get resources() {
                        return e22.resources;
                      },
                      get context() {
                        return e22.context;
                      },
                      get beforeRenderNode() {
                        return h22();
                      },
                      get nodes() {
                        return Pf(q12);
                      },
                      get data() {
                        return Pf(C17);
                      },
                      get routes() {
                        return _13().routes;
                      }
                    });
                  };
                  p10(b20, (x16) => {
                    r24().item ? x16(W7) : Pf(q12) && x16(ve2, 1);
                  });
                }
                $4(F14, D16);
              }), $4(d24, g12);
            };
            p10(O12, (d24) => {
              Pf(E12) ? d24(S18) : d24(P15, -1);
            });
          }
          $4(i21, v19);
        }, M14 = (i21) => {
          var v19 = F4();
          gn(() => K3(v19, Pf(q12))), $4(i21, v19);
        };
        p10(a25, (i21) => {
          r24().component ? i21(c25) : r24().tag ? i21(u23, 1) : i21(M14, -1);
        });
      }
      $4(n22, o32);
    };
    function ce3(n22, r24, o32) {
      return F(n22) ? n22(r24, o32) : n22;
    }
    function te3(n22, r24, o32, a25, c25) {
      if (!n22)
        return;
      const u23 = ce3(n22, r24, o32);
      return k4(u23, c25, a25);
    }
    function de2(n22, r24, o32, a25) {
      const { label: c25 } = k4({ label: n22 }, a25, o32);
      return c25.includes("{{") ? l15(c25, r24, o32.locale) : c25;
    }
    let _13 = er(e22, "scope", 7), h22 = er(e22, "beforeRenderNode", 3, s13), k10 = er(e22, "reduceMotion", 3, false);
    const fe4 = B6();
    let j16;
    const Y10 = we(() => {
      if (e22.data)
        return j16 && d(e22.data, j16) || (j16 = e22.data), j16;
    });
    let w17;
    const A20 = we(() => {
      if (o3(e22.node) || !Pf(Y10))
        return;
      if (!e22.node.data)
        return e22.node.data === false ? void 0 : Pf(Y10);
      const n22 = F(e22.node.data) ? e22.node.data(Pf(Y10), e22.context) : { ...Pf(Y10), ...e22.node.data };
      return w17 && d(n22, w17) || (w17 = n22), w17;
    }), I18 = Hf(() => !!e22.node?.spring), V5 = I18 ? Hf(() => {
      const n22 = {}, r24 = F(e22.node.spring) ? Object.entries(e22.node.spring(b)) : f;
      for (const [o32, a25] of r24) {
        const { value: c25 = null, config: u23, transform: M14 = s13 } = a25;
        n22[o32] = {
          transform: M14,
          spring: new c13(c25, u23 || e22.springOptions)
        };
      }
      return n22;
    }) : null;
    Fn(() => {
      if (!I18 || !Pf(A20) || !V5)
        return;
      const n22 = F(e22.node.spring) ? Object.entries(e22.node.spring(Pf(A20))) : f;
      Hf(() => {
        if (V5)
          for (const [r24, { value: o32, instant: a25 = false }] of n22)
            V5[r24].spring.set(o32, { instant: k10() || a25 });
      });
    });
    let K8 = {};
    const ge3 = we(() => {
      if (!V5)
        return;
      const n22 = {};
      for (const [r24, { spring: o32, transform: a25 }] of Object.entries(V5))
        n22[r24] = a25(o32.current);
      return d(n22, K8) ? K8 : (K8 = n22, n22);
    });
    let L12 = {};
    const N13 = we(() => {
      if (!I18)
        return Pf(A20);
      const n22 = { ...Pf(A20), ...Pf(ge3) };
      return d(n22, L12) || (L12 = n22), L12;
    }), T18 = we(() => {
      const n22 = `${e22.node.key ?? e22.index}`, { children: r24, transition: o32 } = e22.node;
      if (F6(e22.node))
        return {
          // no need for other props as text nodes are just strings
          children: de2(e22.node.children, Pf(N13), e22.resources, e22.propResourceMap)
        };
      let a25;
      if (Hf(() => {
        const i21 = _13().routes;
        n22 && i21?.[n22] && (Object.assign(i21[n22], {
          getRoot() {
            return _13().refs[n22];
          }
        }), a25 = { ...i21[n22] });
      }), N5(e22.node)) {
        const { component: i21, item: v19, props: O12 } = e22.node;
        return h22()(
          {
            key: n22,
            component: i21,
            props: te3(O12, Pf(N13), e22.context, e22.resources, e22.propResourceMap),
            item: v19,
            children: r24,
            data: Pf(N13),
            routes: a25,
            transition: o32
          },
          Pf(N13),
          e22.context
        );
      }
      const { attrs: c25, item: u23, tag: M14 } = e22.node;
      return h22()(
        {
          key: n22,
          tag: M14,
          attrs: te3(c25, Pf(N13), e22.context, e22.resources, e22.propResourceMap),
          item: u23,
          children: r24,
          data: Pf(N13),
          routes: a25,
          transition: o32
        },
        Pf(N13),
        e22.context
      );
    }), q12 = we(() => Pf(T18).children), C17 = we(() => Pf(T18).data), B14 = we(() => Pf(T18).transition);
    var re3 = P5(), me2 = h9(re3);
    {
      var le = (n22) => {
        var r24 = P5(), o32 = h9(r24);
        {
          var a25 = (u23) => {
            var M14 = P5(), i21 = h9(M14);
            {
              var v19 = (S18) => {
                var E12 = P5(), P15 = h9(E12);
                k3(P15, () => "div", false, (d24, g12) => {
                  var p25 = (R12) => {
                    fe4.suspend(R12.currentTarget);
                  };
                  kt(d24, () => ({ onoutrostart: p25 })), rr2(3, d24, () => Pf(B14).fn, () => Pf(B14)), ee2(g12, () => Pf(T18));
                }), $4(S18, E12);
              }, O12 = we(() => Pf(B14).when(Pf(C17)));
              p10(i21, (S18) => {
                Pf(O12) && S18(v19);
              });
            }
            $4(u23, M14);
          }, c25 = (u23) => {
            ee2(u23, () => Pf(T18));
          };
          p10(o32, (u23) => {
            Pf(B14) && Pf(C17) ? u23(a25) : u23(c25, -1);
          });
        }
        $4(n22, r24);
      };
      p10(me2, (n22) => {
        Pf(T18) && n22(le);
      });
    }
    $4(se, re3), O4();
  }

  // node_modules/filepond/esm/elements/components/NodeList/index-svelte.js
  function fe2(b20, o32) {
    C4(o32, true);
    let d24 = er(o32, "context", 19, () => ({})), s23 = er(o32, "routes", 7), M14 = er(o32, "beforeRenderNode", 3, s13), O12 = er(o32, "reduceMotion", 3, false);
    const S18 = {
      // svelte-ignore state_referenced_locally
      refs: {},
      get routes() {
        return s23();
      }
    };
    function k10(t24, e22, r24) {
      return F(t24.if.test) && t24.if.test(e22, r24) ? o(t24.if.then) : t24.elseif && F(t24.elseif.test) && t24.elseif.test(e22, r24) ? o(t24.elseif.then) : I8(t24.else) ? o(t24.else) : [];
    }
    function p25(t24, e22, r24) {
      const n22 = [];
      for (const i21 of k10(t24, e22, r24))
        l14(i21) ? n22.push(...p25(i21, e22, r24)) : n22.push(i21);
      return n22;
    }
    function v19(t24, e22) {
      return o3(t24) ? e22 : `${t24.key ?? e22}`;
    }
    const w17 = we(() => {
      const t24 = [];
      for (const e22 of o(o32.nodes))
        e22 && (l14(e22) ? t24.push(...p25(e22, o32.data || b, d24())) : t24.push(e22));
      return Hf(() => {
        for (const e22 of t24)
          o3(e22) || !e22.routes || (s23() || s23({}), Object.assign(s23(), Object.entries(e22.routes).reduce(
            (r24, [n22, i21]) => {
              const [c25, K8] = n22.split(":"), [l29, j16] = i21.split(".");
              return r24[l29] = {}, r24[c25] = {
                [`on${K8}`]: (...x16) => {
                  r24[l29].getRoot()[j16]?.(...x16);
                }
              }, r24;
            },
            {}
          )));
      }), y(t24).map((e22, r24) => o3(e22) ? { key: `${r24}`, data: o32.data, children: e22 } : e22);
    });
    var g12 = P5(), T18 = h9(g12);
    Te2(T18, 19, () => Pf(w17), (t24, e22) => v19(t24, e22), (t24, e22, r24) => {
      var n22 = P5(), i21 = h9(n22);
      j8(i21, u3, null, (c25) => {
        ct(c25, {
          get node() {
            return Pf(e22);
          },
          get index() {
            return Pf(r24);
          },
          get scope() {
            return S18;
          },
          get data() {
            return o32.data;
          },
          get context() {
            return d24();
          },
          get beforeRenderNode() {
            return M14();
          },
          get reduceMotion() {
            return O12();
          },
          get springOptions() {
            return o32.springOptions;
          },
          get propResourceMap() {
            return o32.propResourceMap;
          },
          get resources() {
            return o32.resources;
          }
        });
      }), $4(t24, n22);
    }), $4(b20, g12), O4();
  }

  // node_modules/filepond/esm/elements/attachments/svg-element.js
  var c15 = /* @__PURE__ */ new Map();
  function o19({ svg: t24 }) {
    let e22 = c15.get(t24);
    if (!e22) {
      const n22 = document.createElement("div");
      n22.innerHTML = t24, e22 = n22.children[0], c15.set(t24, e22);
    }
    return (n22) => {
      const r24 = e22.cloneNode(true);
      return n22.append(r24), () => {
        r24?.remove();
      };
    };
  }

  // node_modules/filepond/esm/elements/components/Button/index-svelte.js
  var at = A10('<span class="icon"></span>');
  var rt = A10('<span class="label"> </span>');
  var dt = A10("<button><!> <!></button>");
  function Gt(S18, t24) {
    C4(t24, true);
    let k10 = er(t24, "class", 3, void 0), D16 = er(t24, "type", 3, "button"), E12 = er(t24, "onclick", 3, t7), C17 = er(t24, "part", 3, void 0), d24 = er(t24, "icon", 3, void 0), b20 = er(t24, "label", 3, void 0), p25 = er(t24, "title", 3, void 0), B14 = er(t24, "disabled", 3, false), v19 = er(t24, "inert", 3, false), F14 = er(t24, "dataset", 3, void 0), G10 = er(t24, "styles", 3, void 0), I18 = er(t24, "ariaDescribedby", 3, void 0), V5 = er(t24, "command", 3, void 0), m19 = er(t24, "commandfor", 3, void 0), W7 = er(t24, "tabindex", 3, void 0), _13 = er(t24, "autofocus", 7, false);
    const g12 = we(() => d24() ? d24().startsWith("<svg") ? d24() : r9(d24()) : void 0);
    let a25;
    Fn(() => {
      x6(a25, F14());
    }), Fn(() => {
      K4(a25, G10());
    }), Fn(() => {
      a25.commandForElement = j(m19()) ? m19() : null;
    }), Fn(() => {
      _13() && !v19() && (a25.focus({ preventScroll: true }), _13(false));
    });
    const j16 = we(k10), q12 = we(() => C10("button", Pf(j16)));
    var n22 = dt(), y16 = T4(n22);
    {
      var w17 = (i21) => {
        var r24 = at();
        d11(r24, () => o19({ svg: Pf(g12) })), $4(i21, r24);
      };
      p10(y16, (i21) => {
        Pf(g12) && i21(w17);
      });
    }
    var z12 = y6(y16, 2);
    {
      var A20 = (i21) => {
        var r24 = rt(), H10 = S4(r24, true);
        gn(() => K3(H10, b20())), $4(i21, r24);
      };
      p10(z12, (i21) => {
        b20()?.length && i21(A20);
      });
    }
    Y4(n22, (i21) => a25 = i21, () => a25), gn(
      (i21) => {
        I7(n22, "type", D16()), p11(n22, 1, L4(Pf(q12))), I7(n22, "part", C17()), n22.disabled = B14(), n22.inert = v19(), I7(n22, "tabindex", W7()), I7(n22, "command", V5()), I7(n22, "commandfor", i21), I7(n22, "aria-describedby", I18()), I7(n22, "title", p25()?.length ? p25() : void 0);
      },
      [() => o3(m19()) ? m19() : void 0]
    ), z2("click", n22, function(...i21) {
      E12()?.apply(this, i21);
    }), $4(S18, n22), O4();
  }
  A9(["click"]);

  // node_modules/filepond/esm/elements/common/extendStyles.js
  var h14 = [];
  var n12 = [];
  function S10() {
    for (const { shadowRoot: t24, styleSheet: o32, key: s23 } of n12)
      t24.adoptedStyleSheets.push(
        // my styles
        o32,
        ...h14.filter((e22) => !e22.rootKeys.length || e22.rootKeys.includes(s23)).map((e22) => e22.styleSheet)
      );
  }
  function c16(t24, ...o32) {
    y3() && (h14.push({ styleSheet: X2(t24), rootKeys: o32 }), S10());
  }
  function d14(t24, o32, s23) {
    const e22 = X2(s23);
    n12.push({ key: o32, shadowRoot: t24, styleSheet: e22 }), S10();
  }

  // node_modules/filepond/esm/elements/components/Button/index.css.js
  var n13 = '.button{--spring: ease-out;--btn-opacity: 1;--_btn-size: var(--btn-size, auto);--_btn-font-size: var(--btn-font-size, auto);--_btn-border-radius: var(--btn-border-radius, 0);--_btn-color: var(--btn-color, currentColor);--_btn-background-color: var(--btn-background-color, transparent);--_btn-backdrop-filter: var(--btn-backdrop-filter, none);--_btn-shadow: var(--btn-shadow, none);--_btn-hover-color: var(--btn-hover-color, currentColor);--_btn-hover-shadow: var(--btn-hover-shadow, none);--_btn-hover-background-color: var(--btn-hover-background-color, transparent);--_btn-focus-color: var(--btn-focus-color, currentColor);--_btn-focus-shadow: var(--btn-focus-shadow, none);--_btn-focus-background-color: var(--btn-focus-background-color, transparent);--_btn-icon-size: var(--btn-icon-size, 1em);--_btn-icon-stroke: var(--btn-icon-stroke, 1.5);--_btn-icon-color: var(--btn-icon-color, currentColor);--_btn-icon-transform: var(--btn-icon-transform, scale(1));--_btn-icon-transition-duration: var(--btn-icon-transition-duration, var(--_500ms, 0));--_btn-icon-transition-easing: var(--btn-icon-transition-easing, var(--spring, linear));--_btn-transition-duration: var(--btn-transition-duration, var(--_150ms, 0));display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-user-select:none;user-select:none;pointer-events:all;width:var(--_btn-size);height:var(--_btn-size);border-radius:var(--_btn-border-radius);background-color:var(--_btn-background-color);backdrop-filter:var(--_btn-backdrop-filter);-webkit-backdrop-filter:var(--_btn-backdrop-filter);transition:color var(--_btn-transition-duration) ease-in-out,background-color var(--_btn-transition-duration) ease-in-out,box-shadow var(--_btn-transition-duration) ease-in-out,width var(--_btn-transition-duration) ease-in-out,height var(--_btn-transition-duration) ease-in-out,opacity var(--_btn-transition-duration) ease-in-out;opacity:var(--btn-opacity, 1);outline:none;box-shadow:var(--_btn-shadow);color:var(--_btn-color)}@supports (animation: linear(1,2 3%)){.button{--spring: linear(0,.0066,.105,.268,.452,.635,.8,.936,1.04,1.11,1.14,1.15,1.15,1.13,1.1,1.07,1.04,1.02,1,.989,.981,.978,.977,.979,.983,.987,.991,.995,.998,1,1,1,1,1,1,1,1,1,1,1)}}.button .icon{flex-shrink:0;color:var(--_btn-icon-color);width:var(--_btn-icon-size);height:var(--_btn-icon-size);stroke-width:var(--_btn-icon-stroke);transform:var(--_btn-icon-transform);transition:transform var(--_btn-icon-transition-duration) var(--_btn-icon-transition-easing),opacity var(--_btn-icon-transition-duration) var(--_btn-icon-transition-easing);margin:max(0px,calc((var(--_btn-size) - var(--_btn-icon-size)) * .5));pointer-events:none}.button .icon>svg{display:block;width:100%;height:100%}.button .label{flex-shrink:1;overflow:hidden;color:currentColor;font-size:var(--_btn-font-size)}.button:disabled{cursor:default}.button:disabled .icon,.button:disabled .label{opacity:calc(var(--btn-opacity, 1) * .3)}@media(pointer:coarse){.button{position:relative}.button:after{--size: 44px;--offset: calc((var(--_btn-size) - var(--size)) * .5);content:"";position:absolute;top:var(--offset);left:var(--offset);width:var(--size);height:var(--size);z-index:1}}';

  // node_modules/filepond/esm/elements/components/Button/index.js
  c16(n13);

  // node_modules/filepond/esm/elements/components/ElementPane/index.css.js
  var r10 = "element-pane{contain:size layout style;pointer-events:none;-webkit-user-select:none;user-select:none;position:absolute;z-index:-1;inset:0}element-pane div{position:absolute;left:0;top:0;isolation:isolate;box-sizing:border-box;border-top:var(--border-top, var(--border));border-right:var(--border-right, var(--border));border-bottom:var(--border-bottom, var(--border));border-left:var(--border-left, var(--border));border-radius:var(--border-radius, 0);background-color:var(--background-color, transparent);box-shadow:var(--box-shadow, none);backdrop-filter:var(--backdrop-filter, none);-webkit-backdrop-filter:var(--backdrop-filter, none);transition:var(--transition, none);opacity:var(--opacity, 1)}";

  // node_modules/filepond/esm/elements/components/ElementPane/index.js
  c16(r10);

  // node_modules/filepond/esm/elements/attachments/measurable.js
  var w7 = 100;
  var l17 = /* @__PURE__ */ new Map();
  var o20 = null;
  function N6() {
    function t24() {
      return !document.hidden;
    }
    o20 = {
      visible: t24(),
      destroy: () => {
        document.removeEventListener("visibilitychange", e22);
      }
    };
    function e22() {
      o20 && (o20.visible = t24()), t24() ? g9() : y8();
    }
    document.addEventListener("visibilitychange", e22), e22();
  }
  var h15;
  function S11() {
    h15 = B6(), h15.on("suspend", (t24) => {
      for (const e22 of a16)
        t24.contains(e22) && O8.add(e22);
    });
  }
  var u11 = null;
  function q6() {
    const t24 = {
      // viewport
      root: null,
      // we're interested in elements near the viewport
      // rootMargin: `0px 0px 0px 0px`,
      rootMargin: `${w7}px 0px 0px ${w7}px`,
      // if one pixel is visible we detect it
      threshold: 0
    }, e22 = new IntersectionObserver((r24) => {
      r24.forEach((n22) => {
        const i21 = n22.boundingClientRect, s23 = n22.target;
        if (!l17.has(s23))
          return;
        const d24 = !(i21.x === 0 && i21.y === 0 && i21.width === 0 && i21.height === 0);
        if (b11.has(s23) && !n22.isIntersecting && !d24)
          return;
        b11.set(s23, n22.isIntersecting);
        const v19 = Array.from(b11.values()).some(Boolean);
        if (u11 && (u11.visible = v19), v19 ? g9() : y8(), !c17.has(s23)) {
          if (d24) {
            const R12 = E6(s23, i21.top, i21.right, i21.bottom, i21.left);
            l17.get(s23).onmeasuresync?.(R12);
          }
          m10.push(s23), a16.push(s23), v19 && g9();
        }
      });
    }, t24);
    u11 = {
      unobserve: (r24) => {
        e22.unobserve(r24);
      },
      observe: (r24) => {
        e22.observe(r24);
      },
      visible: false
    };
  }
  var p13 = f10();
  var c17 = /* @__PURE__ */ new Map();
  var b11 = /* @__PURE__ */ new Map();
  var O8 = /* @__PURE__ */ new Set();
  var m10 = [];
  function E6(t24, e22, r24, n22, i21) {
    if (!l17.has(t24) || O8.has(t24))
      return;
    c17.has(t24) || c17.set(t24, f10());
    const s23 = c17.get(t24);
    if (h13(p13, e22, r24, n22, i21), !l16(s23, p13))
      return p12(s23, p13), s23;
  }
  function F8(t24) {
    const e22 = t24.getBoundingClientRect();
    return E6(
      t24,
      e22.top,
      e22.right,
      e22.bottom,
      e22.left
    );
  }
  var a16 = [];
  var f11 = null;
  function I10() {
    a16.filter((e22) => F8(e22)).forEach((e22) => {
      l17.get(e22)?.onmeasure?.(c17.get(e22));
    }), m10.forEach((e22) => {
      l17.get(e22)?.onmeasure?.(c17.get(e22));
    }), m10.length = 0, f11 = requestAnimationFrame(I10);
  }
  function g9() {
    f11 === null && (!o20?.visible || !u11?.visible || (f11 = requestAnimationFrame(I10)));
  }
  function y8() {
    f11 !== null && (cancelAnimationFrame(f11), f11 = null);
  }
  function P6(t24 = {}) {
    const { onmeasure: e22, onmeasuresync: r24 } = t24;
    return (n22) => {
      u11 || q6(), o20 || N6(), h15 || S11(), l17.set(n22, { onmeasure: e22, onmeasuresync: r24 }), u11?.observe(n22);
      function i21() {
        const s23 = a16.indexOf(n22);
        s23 >= 0 && a16.splice(s23, 1), u11?.unobserve(n22), a(m10, (d24) => d24 === n22), O8.delete(n22), b11.delete(n22), c17.delete(n22), l17.delete(n22), a16.length || (y8(), o20?.destroy(), o20 = null);
      }
      return i21;
    };
  }

  // node_modules/filepond/esm/utils/math.js
  function o21(n22, t24 = 0, r24 = 1) {
    return Math.max(t24, Math.min(n22, r24));
  }
  function a17(n22, t24) {
    const r24 = Math.pow(10, t24);
    return Math.round(n22 * r24) / r24;
  }
  function e12(n22 = 0, t24 = 1, r24 = Math.random) {
    return n22 + r24() * (t24 - n22);
  }
  function c18(n22, t24) {
    return t24 * Math.sign(n22) * Math.log10(1 + Math.abs(n22) / t24);
  }

  // node_modules/filepond/esm/utils/vector.js
  var i13 = o22();
  function o22(t24 = 0, r24 = 0) {
    return {
      x: t24,
      y: r24
    };
  }
  function f12(t24) {
    return o22(t24.x, t24.y);
  }
  function u12(t24, r24) {
    const n22 = t24.x - r24.x, e22 = t24.y - r24.y;
    return n22 * n22 + e22 * e22;
  }
  function v9(t24) {
    return u12(t24, o22());
  }
  function s14(t24, r24) {
    return o22(t24.x + r24.x, t24.y + r24.y);
  }
  function d15(t24, r24) {
    return o22(t24.x - r24.x, t24.y - r24.y);
  }
  function l18(t24, r24) {
    return t24.x === r24.x && t24.y === r24.y;
  }
  function y9(t24, r24) {
    return t24.x * r24.x + t24.y * r24.y;
  }
  function m11(t24, r24, n22) {
    return y9(t24, {
      x: n22.x - r24.x,
      y: n22.y - r24.y
    }) > 0;
  }
  function q7(t24) {
    return o22(-t24.x, -t24.y);
  }
  function I11(t24, r24, n22) {
    return !r24 || !n22 ? { ...t24 } : o22(t24.x + c18(r24.x - t24.x, n22), t24.y + c18(r24.y - t24.y, n22));
  }

  // node_modules/filepond/esm/utils/rect.js
  function n14(t24 = 0, h22 = 0, e22 = 0, i21 = 0) {
    return {
      x: t24,
      y: h22,
      width: e22,
      height: i21
    };
  }
  function l19(t24) {
    return {
      x: t24.left,
      y: t24.top,
      width: t24.right - t24.left,
      height: t24.bottom - t24.top
    };
  }
  function m12(t24, h22) {
    return t24.x === h22.x && t24.y === h22.y && t24.width === h22.width && t24.height === h22.height;
  }
  function c19(t24) {
    return o22(t24.x + t24.width * 0.5, t24.y + t24.height * 0.5);
  }
  function d16(t24, h22) {
    const e22 = t24.x, i21 = t24.x + t24.width, r24 = t24.y, o32 = t24.y + t24.height, u23 = h22.x, f17 = h22.x + h22.width, x16 = h22.y, y16 = h22.y + h22.height;
    return !(e22 > f17 || u23 > i21 || r24 > y16 || x16 > o32);
  }
  function C12(t24, h22) {
    return !(h22.x < t24.x || h22.y < t24.y || h22.x > t24.x + t24.width || h22.y > t24.y + t24.height);
  }
  function B7(t24, h22, e22) {
    return e22 = e22 ?? c19(t24), {
      x: h22 * (t24.x - e22.x) + e22.x,
      y: h22 * (t24.y - e22.y) + e22.y,
      width: h22 * t24.width,
      height: h22 * t24.height
    };
  }
  function F9(t24, h22) {
    return {
      x: t24.x - h22,
      y: t24.y - h22,
      width: t24.width + h22 * 2,
      height: t24.height + h22 * 2
    };
  }
  function L5(t24, h22 = t24.width / t24.height) {
    let { width: e22 } = t24, i21 = e22 / h22;
    return i21 > t24.height && (i21 = t24.height, e22 = i21 * h22), n14((t24.width - e22) * 0.5, (t24.height - i21) * 0.5, e22, i21);
  }
  function P7(t24, h22) {
    return n14(h22(t24.x), h22(t24.y), h22(t24.width), h22(t24.height));
  }

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/blocks/snippet.js
  function l20(n22, o32, ...e22) {
    var p25 = new w4(n22);
    Dn(() => {
      const r24 = o32() ?? null;
      p25.ensure(r24, r24 && ((t24) => r24(t24, ...e22)));
    }, r4);
  }

  // node_modules/filepond/esm/utils/size.js
  function e13(i21 = 0, t24 = 0) {
    return {
      width: i21,
      height: t24
    };
  }
  function n15(i21) {
    return {
      width: i21.width,
      height: i21.height
    };
  }
  function u13(i21, t24) {
    return i21.width === t24.width && i21.height === t24.height;
  }
  function w8(i21) {
    return i21.width === 0 || i21.height === 0;
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/contexts/springElementTreeContext.js
  var e14 = {};
  function i14(n22) {
    g5(e14, n22);
  }
  function x7() {
    return d8(e14);
  }
  function g10() {
    return d8(e14) !== void 0;
  }

  // node_modules/filepond/esm/elements/common/store-svelte.js
  function v10(n22, f17) {
    let r24 = ue(void 0);
    return F(f17) ? Fn(() => {
      const t24 = f17();
      n22(Pf(r24), t24) && X(r24, t24);
    }) : X(r24, f17), {
      set current(t24) {
        if (Pf(r24) === void 0) {
          X(r24, t24);
          return;
        }
        n22(Pf(r24), t24) && X(r24, t24);
      },
      get current() {
        return Pf(r24);
      }
    };
  }

  // node_modules/filepond/esm/elements/components/SpringElement/index-svelte.js
  function sn(At2, n22) {
    C4(n22, true);
    let st3 = er(n22, "reduceMotion", 3, false), z12 = er(n22, "springOptions", 3, void 0), jt = er(n22, "id", 3, void 0), kt2 = er(n22, "tag", 3, "div"), qt = er(n22, "part", 3, void 0), Vt2 = er(n22, "class", 3, void 0), Lt2 = er(n22, "attrs", 3, void 0), Ut3 = er(n22, "subtag", 3, "div"), Wt = er(n22, "subclass", 3, void 0), Bt2 = er(n22, "subattrs", 3, void 0), ut2 = er(n22, "dataset", 3, void 0), at2 = er(n22, "styles", 3, void 0), It = er(n22, "inert", 3, null), Nt = er(n22, "scaleSpringOptions", 3, void 0), D16 = er(n22, "scaleFrom", 3, void 0), v19 = er(n22, "scale", 3, void 0), Yt = er(n22, "opacitySpringOptions", 3, void 0), F14 = er(n22, "opacityFrom", 3, void 0), x16 = er(n22, "opacity", 3, void 0), Gt3 = er(n22, "translation", 19, o22), P15 = er(n22, "translationFrom", 3, void 0), Ht = er(n22, "translationSpringOptions", 3, void 0), m19 = er(n22, "shouldRenderChildren", 3, true), Jt = er(n22, "onroot", 3, void 0), ct2 = er(n22, "onelementmeasure", 3, void 0), lt = er(n22, "onmeasure", 3, void 0), Kt = er(n22, "onmeasureabsoluterect", 3, void 0), Qt2 = er(n22, "onspringcomplete", 3, t7), Xt = er(n22, "beforeRenderChildren", 3, void 0), dt2 = false;
    const d24 = new c13(void 0), p25 = new c13(v19() || 1), g12 = new c13(x16() || 1), Zt = v10((e22, u23) => e22 !== u23, () => Ht()), $t = v10((e22, u23) => e22 !== u23, () => Nt()), te3 = v10((e22, u23) => e22 !== u23, () => Yt());
    Fn(() => {
      Object.assign(d24, {
        ...z12(),
        ...Zt.current,
        precision: 1e-4
      });
    }), Fn(() => {
      Object.assign(p25, {
        ...z12(),
        ...$t.current,
        precision: 1e-4
      });
    }), Fn(() => {
      Object.assign(g12, {
        ...z12(),
        ...te3.current,
        precision: 0.01
      });
    });
    let ft = ue(true), h22 = ue(null);
    Fn(() => {
      Pf(h22) && Kt()?.(Pf(h22));
    });
    let y16 = ue(null), mt2 = ue(null), a25 = ue(void 0);
    const S18 = we(() => Pf(a25) ? f12(Pf(a25)) : void 0), C17 = we(() => Pf(a25) ? n15(Pf(a25)) : void 0), R12 = new c13(void 0);
    Fn(() => {
      Object.assign(R12, z12());
    });
    let J8;
    Fn(() => {
      Pf(C17) && (Pf(C17) && J8 && u13(J8, Pf(C17)) || (R12.set(Pf(C17), { instant: st3() }), J8 = { ...Pf(C17) }));
    });
    let K8, Q8;
    const T18 = we(() => {
      if (Pf(S18))
        return K8 && Pf(S18) && l18(K8, Pf(S18)) || (K8 = { ...Pf(S18) }, Q8 = q7(Pf(S18))), Q8;
    });
    let M14 = ue(false);
    const pt3 = we(Gt3);
    function ee2(e22) {
      e22.parent && (e22.parent.childSpringReadyCount--, e22.parent.childSpringCount--);
    }
    let gt = ue(0), ht4 = ue(0);
    const yt3 = {
      get isReady() {
        return Pf(M14);
      },
      get currentRect() {
        return Pf(y16);
      },
      get currentRectCenter() {
        return Pf(mt2);
      },
      get targetSize() {
        return Pf(C17);
      },
      get currentSize() {
        return R12.current;
      },
      get currentScale() {
        return p25.current * (c25.parent ? c25.parent.currentScale : 1);
      },
      get childSpringCount() {
        return Pf(gt);
      },
      set childSpringCount(e22) {
        X(gt, e22, true);
      },
      get childSpringReadyCount() {
        return Pf(ht4);
      },
      set childSpringReadyCount(e22) {
        X(ht4, e22, true);
      },
      parent: null
    };
    if (!g10())
      i14(yt3);
    else {
      const e22 = x7(), u23 = Object.assign(yt3, { parent: e22 });
      e22.childSpringCount++, i14(u23);
    }
    const c25 = x7(), X4 = we(() => ({ instant: st3() }));
    function A20() {
      dt2 || Qt2()({
        opacity: g12.current,
        scale: p25.current
      });
    }
    let j16;
    const w17 = we(() => {
      if (!Pf(S18))
        return;
      const e22 = o22(Pf(S18).x + Pf(pt3).x, Pf(S18).y + Pf(pt3).y);
      return j16 && l18(j16, e22) ? j16 : (j16 = e22, e22);
    });
    let Z7;
    Fn(() => {
      if (Pf(w17)) {
        if (!m19()) {
          d24.set(Pf(w17), { instant: true });
          return;
        }
        P15() && (!Z7 || !l18(P15(), Z7)) && (d24.set(o22(Pf(w17).x + P15().x, Pf(w17).y + P15().y), { instant: true }), Z7 = { ...P15() }), !(d24.current && l18(d24.current, Pf(w17))) && d24.set(Pf(w17), {
          instant: Pf(X4).instant || !Pf(ft)
        });
      }
    }), m(v19()) && v19() === p25.current && v19() !== 1 && A20();
    let St;
    Fn(() => {
      m19() && (m(D16()) && D16() !== St && (p25.set(D16(), { instant: true }), St = D16()), !(!m(v19()) || p25.target === v19()) && p25.set(v19(), Pf(X4)).then(() => {
        Hf(() => {
          A20();
        });
      }).catch(t7));
    }), m(x16()) && x16() === g12.current && x16() !== 1 && A20();
    let Ct;
    Fn(() => {
      m19() && (m(F14()) && F14() !== Ct && (g12.set(F14(), { instant: true }), Ct = F14()), !(!m(x16()) || g12.target === x16()) && g12.set(x16(), Pf(X4)).then(() => {
        Hf(() => {
          A20();
        });
      }).catch(t7));
    });
    const Rt = we(() => {
      const e22 = c25.parent?.currentRect;
      return e22 || n14();
    }), ne = we(() => c25.childSpringCount > 0), re3 = we(() => !!Pf(y16) || !Pf(ne));
    Fn(() => {
      Pf(re3) && (Pf(M14) || (X(M14, true), c25.parent && c25.parent.childSpringReadyCount++));
    });
    let $14 = ue(false);
    Fn(() => {
      Pf($14) || X($14, c25.childSpringCount === c25.childSpringReadyCount);
    });
    let vt = 1;
    Fn(() => {
      vt = c25.parent ? c25.parent.currentScale : 1;
    });
    function ie(e22) {
      const u23 = l19(e22);
      if (u23.width <= 0 || u23.height <= 0)
        return;
      Pf(M14) && lt() && lt()(e22);
      const q12 = c25.parent?.currentRectCenter || o22();
      X(h22, B7(u23, 1 / vt, q12));
      const o32 = n14(Pf(h22).x - Pf(Rt).x, Pf(h22).y - Pf(Rt).y, Pf(h22).width, Pf(h22).height);
      if (o32.x = a17(o32.x, 5), o32.y = a17(o32.y, 5), o32.width = a17(o32.width, 5), o32.height = a17(o32.height, 5), Pf(a25)) {
        const tt2 = Pf(a25).width, O12 = o32.width, V5 = Math.abs(tt2 - O12), et2 = Pf(a25).x + Pf(a25).width, L12 = o32.x + o32.width, nt = Math.abs(et2 - L12), U12 = Math.abs(Pf(a25).y - o32.y);
        X(ft, !(nt < 1e-4 && V5 > 1e-4 && U12 < 1e-4));
      }
      Pf(a25) && m12(Pf(a25), o32) || (X(a25, { ...o32 }), F(ct2()) && ct2()({ ...Pf(a25) }));
    }
    function oe5(e22) {
      const u23 = l19(e22);
      X(y16, B7(u23, 1 / c25.currentScale)), X(mt2, c19(Pf(y16)));
    }
    const se = we(() => !!Pf(y16)), ue4 = we(() => !m19() || !Pf(T18) || !d24.current || !R12.current ? false : (
      // not yet at target position
      d24.current.x + Pf(T18).x !== 0 || d24.current.y + Pf(T18).y !== 0 || // not yet at taget size
      R12.current.width !== Pf(C17).width || R12.current.height !== Pf(C17).height || // not yet at target scale
      p25.current !== 1
    )), _13 = we(() => Pf(ue4)), ae2 = we(() => Pf(_13) ? "relative" : null), ce3 = we(() => Pf(_13) ? `${Pf(T18).x}px` : null), le = we(() => Pf(_13) ? `${Pf(T18).y}px` : null), de2 = we(() => Pf(_13) ? "center" : null), fe4 = we(() => m(g12.current) && g12.current < 1 ? g12.current : null), me2 = we(() => Pf(_13) ? `translate3d(${d24.current?.x}px,${d24.current?.y}px,0)scale(${p25.current})` : null);
    let k10 = ue(void 0);
    Fn(() => {
      if (!m19() || !Pf(h22)) {
        Pf(y16) && X(k10, n15(Pf(y16)));
        return;
      }
      X(k10, n15(Pf(h22)));
    });
    let b20 = ue(void 0);
    Fn(() => {
      !Pf(b20) || !m19() || !ut2() || x6(Pf(b20), ut2());
    }), Fn(() => {
      !Pf(b20) || !m19() || !at2() || K4(Pf(b20), at2());
    }), Fn(() => {
      Jt()?.(Pf(b20));
    });
    const pe2 = we(() => Pf(y16) !== null ? {
      // @ts-ignore
      ...Pf(y16),
      ...R12.current
    } : { ...R12.current }), ge3 = we(() => Xt()?.({ visualRect: Pf(pe2) }));
    l11(() => {
      dt2 = true, ee2(c25);
    });
    var xt2 = P5(), he = h9(xt2);
    k3(he, kt2, false, (e22, u23) => {
      Y4(e22, (O12) => X(b20, O12), () => Pf(b20)), d11(e22, () => Pf($14) && P6({ onmeasure: ie })), kt(e22, () => ({
        id: jt(),
        class: Vt2(),
        part: qt(),
        ...Lt2(),
        inert: It(),
        [g7]: {
          contain: "layout",
          height: m19() ? void 0 : `${Pf(k10)?.height}px`,
          opacity: m19() ? void 0 : F14()
        }
      }));
      var q12 = P5(), o32 = h9(q12);
      {
        var tt2 = (O12) => {
          var V5 = P5(), et2 = h9(V5);
          k3(et2, Ut3, false, (L12, nt) => {
            d11(L12, () => P6({ onmeasure: oe5 })), kt(L12, () => ({
              class: Wt(),
              ...Bt2(),
              [g7]: {
                position: Pf(ae2),
                left: Pf(ce3),
                top: Pf(le),
                transformOrigin: Pf(de2),
                transform: Pf(me2),
                opacity: Pf(fe4),
                height: "100%",
                "min-height": Pf(se) ? void 0 : `${Pf(k10)?.height}px`,
                "max-height": "inherit"
              }
            }));
            var U12 = P5(), ye2 = h9(U12);
            l20(ye2, () => n22.children, () => Pf(ge3)), $4(nt, U12);
          }), $4(O12, V5);
        };
        p10(o32, (O12) => {
          m19() && O12(tt2);
        });
      }
      $4(u23, q12);
    }), $4(At2, xt2), O4();
  }

  // node_modules/filepond/esm/elements/common/motionGuard.js
  function d17({ timeout: i21 = 100 }) {
    const { on: a25, pub: r24 } = o2();
    let e22 = true, t24 = [];
    return {
      on: a25,
      register(o32) {
        let n22;
        return {
          prevent() {
            t24 = s(t24, o32), e22 && (e22 = false, r24("change", !e22)), clearTimeout(n22), n22 = setTimeout(() => {
              t24 = l(t24, (s23) => s23 === o32);
              const u23 = t24.length === 0;
              u23 !== e22 && (e22 = u23, r24("change", !e22));
            }, i21);
          }
        };
      }
    };
  }

  // node_modules/filepond/esm/elements/common/motionState-svelte.js
  var i15 = b7({ prefersReducedMotion: void 0, reduceMotion: false });
  var u14 = d17({ timeout: 100 });
  u14.on("change", (o32) => {
    i15.reduceMotion = o32;
  });
  var d18;
  var M7 = u14.register("window");
  function m13() {
    M7.prevent();
  }
  var e15 = null;
  function n16() {
    e15 && (i15.prefersReducedMotion = e15.matches);
  }
  function l21() {
    y3() && (d18 = O9(window, "resize", m13), e15 = window.matchMedia("(prefers-reduced-motion: reduce)"), e15.addEventListener("change", n16), n16());
  }
  function p14() {
    d18?.(), e15?.removeEventListener("change", n16), e15 = null;
  }
  var r11 = 0;
  function R6() {
    return r11 === 0 && l21(), r11++, {
      get current() {
        return i15;
      },
      destroy() {
        r11--, r11 === 0 && p14();
      }
    };
  }
  function y10(o32, t24 = "auto") {
    return t24 === "on" || t24 === "" ? true : t24 === "off" ? o32.reduceMotion : o32.prefersReducedMotion || o32.reduceMotion;
  }

  // node_modules/filepond/esm/elements/components/ElementPane/index-svelte.js
  var A12 = A10("<element-pane><div></div></element-pane>", 2);
  function Y5(u23, e22) {
    C4(e22, true);
    let m19 = er(e22, "opacity", 3, void 0), _13 = er(e22, "precision", 3, 1);
    function n22(o32) {
      return m(o32) ? a17(Math.max(o32, 0), _13()) : 0;
    }
    const a25 = we(() => n22(e22.width)), p25 = we(() => n22(e22.height)), v19 = we(() => m(m19()) ? m19() > 0 : true), y16 = we(() => Pf(a25) > 0 && Pf(p25) > 0 && Pf(v19)), g12 = we(() => `${Pf(a25)}px`), x16 = we(() => `${Pf(p25)}px`);
    var f17 = P5(), b20 = h9(f17);
    {
      var w17 = (o32) => {
        var i21 = A12();
        gn(() => Ut(i21, "part", e22.part));
        var H10 = T4(i21);
        let s23;
        gn(() => {
          p11(i21, 1, L4(e22.class)), s23 = e8(H10, "", s23, {
            opacity: m19(),
            width: Pf(g12),
            height: Pf(x16)
          });
        }), $4(o32, i21);
      };
      p10(b20, (o32) => {
        Pf(y16) && o32(w17);
      });
    }
    $4(u23, f17), O4();
  }

  // node_modules/filepond/esm/elements/FilePondSourceList/index-svelte.js
  var te2 = A10('<p part="dialog-title"> </p>');
  var ee = A10("<element-pane-wrapper><!></element-pane-wrapper>", 2);
  var re = A10('<dialog part="dialog" closedby="closerequest"><form method="dialog" part="dialog-form"><div part="dialog-header"><!> <!></div> <div part="dialog-content"><!></div> <div part="dialog-footer"><!> <!></div></form> <!></dialog> <!>', 1);
  var oe3 = A10('<div class="root"><!></div>');
  function qe(pt3, n22) {
    C4(n22, true);
    let gt = er(n22, "disabled", 3, false), V5 = er(n22, "sources", 19, () => []), x16 = er(n22, "assets", 19, () => ({})), M14 = er(n22, "locale", 19, () => ({})), C17 = er(n22, "propResourceMap", 19, () => ({ title: "locale", label: "locale", icon: "assets" })), U12 = er(n22, "beforeRenderNode", 3, s13);
    const W7 = R6(), g12 = we(() => y10(W7.current, n22.reducedMotionPreference));
    let Z7 = ue(b7({})), $14 = ue(0), N13 = ue(void 0);
    Fn(() => {
      Pf(N13) && B8(Pf(N13), "sourceschange", { detail: V5().length });
    });
    let d24 = ue(void 0), m19 = ue(void 0), R12 = ue(false);
    const mt2 = we(() => k4({ icon: "close", label: "close" }, C17(), { locale: M14(), assets: x16() })), ft = we(() => k4({ label: "cancel" }, C17(), { locale: M14(), assets: x16() })), ht4 = we(() => k4({ label: "import" }, C17(), { locale: M14(), assets: x16() }));
    let tt2 = ue("");
    function vt(e22) {
      e22.command === "show-modal" && _t3(e22);
    }
    function bt4(e22) {
      Pf(d24)?.open || Ot();
    }
    function _t3(e22) {
      X(tt2, e22?.source?.textContent.trim() || "");
    }
    function Ot(e22) {
      u2() || et2();
    }
    function yt3(e22) {
      const r24 = e22.currentTarget;
      e22.target !== r24 || !Pf(f17) || C12(Pf(f17), o22(e22.clientX, e22.clientY)) || r24.close();
    }
    function xt2(e22) {
      e22.propertyName !== "display" || Pf(d24)?.open || et2();
    }
    function et2() {
      X(f17, null), l29.set(null, { instant: true }), X(_13, null), w17.set(null, { instant: true }), P15.set(0, { instant: true }), X(R12, false);
    }
    let f17 = ue(null), l29 = new c13(null);
    Fn(() => {
      Pf(f17) && l29.set(Pf(f17), { instant: Pf(g12) });
    }), Fn(() => {
      Object.assign(l29, n22.springOptions);
    });
    function Mt2(e22) {
      if (!Pf(d24)?.open || !Pf(m19)?.children.length)
        return;
      const r24 = l19(e22);
      if (Pf(R12)) {
        X(f17, r24, true);
        return;
      }
      const i21 = 10;
      X(
        f17,
        {
          x: r24.x + i21,
          y: r24.y + i21,
          width: r24.width - i21 * 2,
          height: r24.height - i21 * 2
        },
        true
      ), requestAnimationFrame(() => {
        X(f17, r24, true), X(R12, true);
      });
    }
    let P15 = new c13(0);
    Fn(() => {
      Object.assign(P15, n22.springOptions);
    });
    let _13 = ue(null), w17 = new c13(null);
    Fn(() => {
      Pf(_13) && (w17.set(Pf(_13), { instant: Pf(g12) }), P15.set(1, { instant: Pf(g12) }));
    }), Fn(() => {
      Object.assign(w17, n22.springOptions);
    });
    const Ct = we(() => {
      if (!Pf(_13) || !w17.current)
        return;
      const { x: e22, y: r24, width: i21, height: S18 } = Pf(_13), { x: D16, y: E12, width: B14, height: L12 } = w17.current, k10 = E12 - r24, v19 = e22 + i21 - (D16 + B14), q12 = r24 + S18 - (E12 + L12), F14 = D16 - e22;
      if (!(k10 === 0 && v19 === 0 && q12 === 0 && F14 === 0))
        return `${k10}px ${v19}px ${q12}px ${F14}px`;
    });
    function Rt(e22) {
      !Pf(d24)?.open || !Pf(m19)?.children.length || X(_13, l19(e22), true);
    }
    function wt2() {
      Pf(m19)?.querySelector("[autofocus]")?.focus(), Pf(m19)?.querySelectorAll("button[command=close]").forEach((r24) => {
        r24.commandForElement = Pf(d24);
      });
    }
    function St(e22, r24) {
      X(Z7, { data: r24, nodes: e22 }, true);
    }
    function Dt(e22) {
      X($14, e22, true);
    }
    Fn(() => {
      if (!Pf(d24))
        return;
      const e22 = O9(Pf(d24), "command", vt);
      return () => {
        e22();
      };
    });
    const T18 = we(() => Pf(g12) || !Pf(R12)), rt3 = new MutationObserver((e22) => {
      let r24 = false;
      for (const i21 of e22)
        for (const S18 of i21.addedNodes)
          if (S18.nodeType === Node.ELEMENT_NODE && (r24 = true, r24))
            break;
      r24 && wt2();
    });
    Fn(() => {
      if (Pf(m19))
        return rt3.observe(Pf(m19), { childList: true }), () => {
          rt3.disconnect();
        };
    }), l11(() => {
      W7.destroy();
    });
    var X4 = oe3(), Et = T4(X4);
    {
      var Nt = (e22) => {
        var r24 = re(), i21 = h9(r24), S18 = we(() => u2() ? xt2 : t7);
        let D16;
        var E12 = T4(i21), B14 = T4(E12), L12 = T4(B14);
        sn(L12, {
          get reduceMotion() {
            return Pf(T18);
          },
          class: "dialog-title-spring",
          get springOptions() {
            return n22.springOptions;
          },
          children: (o32, u23) => {
            var c25 = te2(), Y10 = S4(c25, true);
            gn(() => K3(Y10, Pf(tt2))), $4(o32, c25);
          },
          $$slots: { default: true }
        });
        var k10 = y6(L12, 2);
        sn(k10, {
          class: "dialog-button-close-spring",
          get reduceMotion() {
            return Pf(T18);
          },
          get springOptions() {
            return n22.springOptions;
          },
          children: (o32, u23) => {
            Gt(o32, rr(() => Pf(mt2), {
              part: "dialog-button-close",
              command: "close",
              get commandfor() {
                return Pf(d24);
              }
            }));
          },
          $$slots: { default: true }
        });
        var v19 = y6(B14, 2), q12 = T4(v19);
        {
          let o32 = we(() => ({
            reduceMotion: Pf(g12),
            springOptions: n22.springOptions
          })), u23 = we(() => ({ locale: M14(), assets: x16() }));
          fe2(q12, rr(() => Pf(Z7), {
            get context() {
              return Pf(o32);
            },
            get reduceMotion() {
              return Pf(g12);
            },
            get springOptions() {
              return n22.springOptions;
            },
            get resources() {
              return Pf(u23);
            },
            get propResourceMap() {
              return C17();
            },
            get beforeRenderNode() {
              return U12();
            }
          }));
        }
        Y4(v19, (o32) => X(m19, o32), () => Pf(m19)), d11(v19, () => P6({ onmeasure: Rt }));
        var F14 = y6(v19, 2), ot2 = T4(F14);
        sn(ot2, {
          class: "dialog-button-cancel-spring",
          get reduceMotion() {
            return Pf(T18);
          },
          get springOptions() {
            return n22.springOptions;
          },
          children: (o32, u23) => {
            Gt(o32, rr(() => Pf(ft), {
              part: "dialog-button-cancel",
              get commandfor() {
                return Pf(d24);
              },
              command: "close"
            }));
          },
          $$slots: { default: true }
        });
        var Pt = y6(ot2, 2);
        sn(Pt, {
          class: "dialog-button-import-spring",
          get reduceMotion() {
            return Pf(T18);
          },
          get springOptions() {
            return n22.springOptions;
          },
          children: (o32, u23) => {
            {
              let c25 = we(() => ({ counter: Pf($14) }));
              Gt(o32, rr(() => Pf(ht4), {
                get dataset() {
                  return Pf(c25);
                },
                part: "dialog-button-import",
                type: "submit"
              }));
            }
          },
          $$slots: { default: true }
        });
        var Tt3 = y6(E12, 2);
        {
          var Bt2 = (o32) => {
            var u23 = ee();
            let c25;
            var Y10 = T4(u23);
            Y5(Y10, {
              get width() {
                return l29.current.width;
              },
              get height() {
                return l29.current.height;
              }
            }), gn(() => c25 = e8(u23, "", c25, {
              left: l29.target ? `${-l29.target.x}px` : void 0,
              top: l29.target ? `${-l29.target.y}px` : void 0,
              translate: l29.current ? `${l29.current.x}px ${l29.current.y}px` : void 0
            })), $4(o32, u23);
          };
          p10(Tt3, (o32) => {
            l29.current && o32(Bt2);
          });
        }
        Y4(i21, (o32) => X(d24, o32), () => Pf(d24)), d11(i21, () => P6({ onmeasure: Mt2 }));
        var Lt2 = y6(i21, 2);
        {
          let o32 = we(() => ({ locale: M14(), assets: x16() })), u23 = we(() => ({ items: V5() })), c25 = we(() => ({
            disabled: gt(),
            dialog: Pf(d24),
            reduceMotion: Pf(g12),
            springOptions: n22.springOptions,
            setDialogContentTemplate: St,
            setDialogImportButtonCount: Dt
          }));
          fe2(Lt2, {
            get reduceMotion() {
              return Pf(g12);
            },
            get springOptions() {
              return n22.springOptions;
            },
            get resources() {
              return Pf(o32);
            },
            get propResourceMap() {
              return C17();
            },
            get nodes() {
              return n22.template;
            },
            get data() {
              return Pf(u23);
            },
            get context() {
              return Pf(c25);
            },
            get beforeRenderNode() {
              return U12();
            }
          });
        }
        gn(() => {
          I7(i21, "data-visible", Pf(R12) ? "" : void 0), D16 = e8(i21, "", D16, {
            "--dialog-content-clip-path": Pf(Ct),
            "--dialog-transition": P15.current
          });
        }), j5("transitionend", i21, function(...o32) {
          Pf(S18)?.apply(this, o32);
        }), z2("click", i21, yt3), j5("toggle", i21, bt4), $4(e22, r24);
      };
      p10(Et, (e22) => {
        V5().length && e22(Nt);
      });
    }
    Y4(X4, (e22) => X(N13, e22), () => Pf(N13)), $4(pt3, X4), O4();
  }
  A9(["click"]);

  // node_modules/filepond/esm/utils/dom.js
  function B8(t24, e22, r24) {
    t24.dispatchEvent(new CustomEvent(e22, r24));
  }
  function O9(t24, e22, r24, i21) {
    return t24.addEventListener(e22, r24, i21), () => A13(t24, e22, r24, i21);
  }
  function A13(t24, e22, r24, i21) {
    t24.removeEventListener(e22, r24, i21);
  }
  function k5(t24) {
    return typeof t24 == "string" ? document.querySelector(t24) ?? void 0 : t24;
  }
  function E7(t24, e22) {
    e22.split(";").forEach((r24) => {
      const [i21, n22] = r24.split(":");
      if (!i21.length || !n22)
        return;
      const [o32, u23] = n22.split("!important");
      t24.style.setProperty(
        i21,
        o32,
        typeof u23 == "string" ? "important" : void 0
      );
    });
  }
  function z6(t24, e22 = {}, r24 = []) {
    const i21 = document.createElement(t24), n22 = Object.getOwnPropertyDescriptors(i21.__proto__);
    for (const [o32, u23] of Object.entries(e22))
      u23 !== void 0 && (o32 === "style" && typeof u23 == "string" ? E7(i21, u23) : n22[o32]?.set || o32 === "textContent" || o32 === "innerHTML" || typeof u23 == "function" ? i21[o32] = u23 : i21.setAttribute(o32, `${u23}`));
    return i21.append(...y(r24)), i21;
  }
  function x6(t24, e22) {
    e22 && Object.entries(e22).forEach(([r24, i21]) => {
      if (i21 === void 0) {
        delete t24.dataset[r24];
        return;
      }
      const n22 = `${i21}`;
      t24.dataset[r24] !== n22 && (t24.dataset[r24] = n22);
    });
  }
  function K4(t24, e22) {
    e22 && Object.entries(e22).forEach(([r24, i21]) => {
      if (i21 === void 0) {
        t24.style.removeProperty(r24);
        return;
      }
      t24.style.setProperty(r24, `${i21}`);
    });
  }
  function M8(t24, e22) {
    e22.forEach((r24) => {
      t24.removeAttribute(r24);
    });
  }
  function G3(t24, e22, r24) {
    o3(r24) || m(r24) || O(r24) ? t24.setAttribute(e22, `${r24}`) : t24.removeAttribute(e22);
  }
  function J4(t24, e22, r24) {
    r24 ? t24.hasAttribute(e22) || t24.setAttribute(e22, "") : t24.hasAttribute(e22) && t24.removeAttribute(e22);
  }
  function S12(t24, e22) {
    if (t24.hasAttribute(e22)) {
      const r24 = t24.getAttribute(e22);
      return r24 === "" ? true : r24;
    }
  }
  function Q4(t24, ...e22) {
    for (const r24 of e22)
      if (r24.hasAttribute(t24))
        return S12(r24, t24);
  }
  function U5(t24) {
    return t24 ? "" : void 0;
  }
  function W2(t24, e22) {
    if (!t24.hasAttribute(e22))
      return;
    const r24 = t24.getAttribute(e22);
    return /[a-z]$/i.test(r24) ? r24 : parseFloat(r24);
  }
  function X2(t24) {
    const e22 = new CSSStyleSheet();
    return e22.replaceSync(t24), P8(e22), e22;
  }
  var s15 = /* @__PURE__ */ new Set();
  function v11({ name: t24, syntax: e22, inherits: r24, initialValue: i21 }) {
    s15.has(t24) || (CSS.registerProperty({
      name: t24,
      syntax: e22,
      inherits: r24,
      initialValue: i21 ?? void 0
    }), s15.add(t24));
  }
  function P8(t24) {
    for (const e22 of t24.cssRules)
      e22 instanceof CSSPropertyRule && v11(e22);
  }
  function T12(t24) {
    return y3() ? !!customElements.get(t24) : false;
  }
  function F10(t24, e22) {
    y3() && (T12(t24) || customElements.define(t24, e22));
  }
  function Y6(t24 = {}) {
    for (const [e22, r24] of Object.entries(t24))
      F10(e22, r24);
  }

  // node_modules/filepond/esm/utils/debounce.js
  function s16(n22, i21) {
    const { timeout: r24 = 16, beforeDebounce: m19 = t7, runLast: c25 = true } = i21 ?? {};
    let e22, u23;
    return (...t24) => {
      m19(...t24), clearTimeout(u23);
      const o32 = Date.now();
      if (e22 && o32 - e22 < r24) {
        c25 && (u23 = setTimeout(() => {
          e22 = Date.now(), n22(...t24);
        }, o32 - e22));
        return;
      }
      e22 = o32, n22(...t24);
    };
  }

  // node_modules/filepond/esm/extensions/common/status.js
  var e16 = /* @__PURE__ */ ((r24) => (r24.Info = "info", r24.Warning = "warning", r24.Success = "success", r24.Error = "error", r24.System = "system", r24))(e16 || {});

  // node_modules/filepond/esm/core/entryTree.js
  function xt(O12) {
    const {
      beforeInsertEntries: A20 = s13,
      beforeOnboardEntry: N13,
      beforeUpdateEntryWithProps: R12
    } = O12 ?? {}, { on: W7, pub: x16 } = o2(), a25 = {
      entries: []
    }, p25 = /* @__PURE__ */ new Map();
    let u23 = false;
    function S18(t24) {
      const n22 = N13 ? N13(t24) : M(t24) || C(t24) ? t24 : false;
      if (n22 !== false)
        return n22.id = n22.id ?? g2(), n22;
    }
    function T18(t24) {
      x16("insertEntry", t24), !(M(t24) && c2(t24.file) && F14(t24)) && z12(t24);
    }
    function C17(t24) {
      x16("removeEntry", t24);
    }
    function z12(t24) {
      x16("updateEntry", t24);
    }
    function F14(t24) {
      let n22 = false;
      const e22 = W7("updateEntry", () => {
        e22(), n22 = true;
      });
      return x16("updateEntryData", t24), n22;
    }
    function d24() {
      x16("updateEntries", a25.entries);
    }
    function E12(t24, n22 = []) {
      t24 || (p25.clear(), t24 = a25.entries), t24.forEach((e22, r24) => {
        p25.set(e22.id, [...n22, r24]), C(e22) && E12(e22.entries, [...n22, r24]);
      });
    }
    function _13() {
      p25.clear();
    }
    function k10(t24) {
      return u(t24) ? t24 : [t24];
    }
    function y16(t24, n22 = a25) {
      const e22 = t24;
      for (let r24 = 0; r24 < e22.length; r24++) {
        const i21 = e22[r24], o32 = n22.entries[i21];
        if (C(o32) && r24 < e22.length) {
          n22 = o32;
          continue;
        }
        return o32;
      }
      return n22;
    }
    function v19(t24) {
      const n22 = t24.slice(0, t24.length - 1);
      return y16(n22);
    }
    function g12(t24) {
      if (!b2(t24)) {
        if (m(t24))
          return a25.entries[t24] ? [t24] : void 0;
        if (u(t24) && t24.every(m))
          return t24;
        if (o3(t24) || o3(t24.id)) {
          const n22 = t24.id ?? t24;
          return p25.get(n22);
        }
        if (h2(t24)) {
          const n22 = p4(a25.entries, (e22) => l2(t24, e22));
          return n22 && p25.get(n22.id);
        }
      }
    }
    function M14(t24, ...n22) {
      let e22 = false;
      for (const r24 of n22) {
        let i21 = false;
        M(t24) && M(r24) && // new entry carries a file object
        a2(r24.file) && // these files are different so we're gonna update data
        t24.file !== r24.file && (i21 = true), R12 && R12(t24, r24, i21), i21 && (e22 = true), t24 = v(t24, r24);
      }
      return [t24, e22];
    }
    function G10(t24, ...n22) {
      const e22 = g12(t24);
      if (!e22)
        return;
      const r24 = v19(e22);
      if (!r24)
        return;
      const i21 = y(n22), o32 = e22.at(-1);
      if (g(o32))
        return;
      const [f17, s23] = M14(
        r24.entries[o32],
        ...i21
      );
      r24.entries = r24.entries.toSpliced(o32, 1, f17);
      let c25 = false;
      return s23 && (c25 = F14(f17)), c25 || z12(f17), u23 || d24(), f17;
    }
    function H10(t24, n22) {
      let e22 = o(t24), r24 = a25, i21 = -1;
      n22 = u(n22) || m(n22) && n22 > -1 ? n22 : a25.entries.length;
      const o32 = k10(n22);
      for (let s23 = 0; s23 < o32.length; s23++) {
        const c25 = o32[s23];
        if (c25 < 0)
          return;
        if (C(r24.entries[c25]) && s23 < o32.length) {
          r24 = r24.entries[c25];
          continue;
        }
        i21 = c25;
        break;
      }
      const f17 = A20(
        y(e22.map((s23) => S18(s23))),
        r24.entries
      );
      u23 = true, r24.entries = r24.entries.toSpliced(i21, 0, ...f17), E12(), f17.forEach((s23) => T18(s23)), d24(), u23 = false;
    }
    function J8(t24, ...n22) {
      const e22 = g12(t24);
      if (!e22)
        return;
      const r24 = v19(e22);
      if (!r24 || !C(r24))
        return;
      const i21 = e22.at(-1);
      if (g(i21))
        return;
      u23 = true;
      const o32 = y16(e22), f17 = A20(
        y(n22.flat().map(S18)),
        r24.entries.filter((s23) => s23.id !== o32.id)
      );
      r24.entries = r24.entries.toSpliced(i21, 1, ...f17), E12(), C17({ entry: o32, index: [-1] }), f17.forEach(T18), d24(), u23 = false;
    }
    function K8(t24, n22) {
      const e22 = g12(t24);
      if (!e22)
        return;
      const r24 = v19(e22);
      if (!r24 || !C(r24))
        return;
      const i21 = k10(n22), o32 = v19(i21);
      if (!o32 || !C(o32))
        return;
      const f17 = e22.at(-1);
      if (g(f17))
        return;
      const s23 = i21.at(-1);
      if (g(s23))
        return;
      const c25 = r24.entries[f17];
      r24.entries = r24.entries.toSpliced(f17, 1), o32.entries = o32.entries.toSpliced(s23, 0, c25), E12(), d24();
    }
    function L12(...t24) {
      const n22 = y(t24).map((e22) => {
        if (m(e22))
          return a25.entries[e22];
        if (u(e22) && e22.every(m))
          return y16(e22);
        if (o3(e22) || o3(e22.id)) {
          const r24 = e22.id ?? e22, i21 = p25.get(r24);
          return g(i21) ? void 0 : y16(i21);
        }
      });
      return t24.length === 1 ? n22[0] : n22;
    }
    function Q8(...t24) {
      const n22 = t24[0] === -1 ? (
        // last item
        [[a25.entries.length - 1]]
      ) : (
        // no params -> remove all
        t24.length === 0 || t24[0] === void 0 ? Array.from(p25.values()) : (
          // else find item
          [...arguments].map(g12)
        )
      ), e22 = [], r24 = [];
      for (const i21 of n22) {
        if (!i21) {
          e22.push(void 0);
          continue;
        }
        const o32 = v19(i21);
        if (!o32 || !C(o32)) {
          e22.push(void 0);
          continue;
        }
        const f17 = i21.at(-1);
        if (g(f17))
          return;
        const s23 = o32.entries[f17];
        s23 && (e22.push({ entry: s23, index: i21 }), o32.entries = o32.entries.toSpliced(f17, 1, void 0), r24.push(o32));
      }
      return r24.forEach((i21) => {
        i21.entries = y(i21.entries);
      }), e22.length && (E12(), u23 = true, y(e22).forEach((i21) => C17(i21)), d24(), u23 = false), arguments.length === 1 ? e22[0] : e22;
    }
    function V5(t24) {
      a25.entries = l5(a25.entries, t24), E12(), d24();
    }
    function X4(t24) {
      u23 = true;
      const n22 = [], e22 = [], r24 = [], i21 = new Set(p25.keys()), o32 = /* @__PURE__ */ new Set(), f17 = e2(t24, (s23) => {
        const c25 = o3(s23.id) && g12(s23.id);
        if (c25) {
          o32.add(s23.id);
          const l29 = s23, B14 = y16(c25);
          if (l29 === B14)
            return B14;
          const [j16, $14] = M14(
            B14,
            l29
          );
          return r24.push([j16, $14]), j16;
        } else {
          const l29 = S18(s23);
          return l29 ? (e22.push(l29), l29) : void 0;
        }
      });
      Array.from(i21).filter((s23) => !o32.has(s23)).forEach((s23) => {
        const c25 = g12(s23), l29 = y16(c25);
        n22.push({ entry: l29, index: [-1] });
      }), a25.entries = f17, E12(), n22.forEach(C17), e22.forEach(T18), r24.forEach(([s23, c25]) => {
        c25 && F14(s23) || z12(s23);
      }), d24(), u23 = false;
    }
    function Y10(t24) {
      u23 = true;
      const n22 = d4(e2(t24, S18), Boolean);
      a25.entries = n22, E12(), a5(a25.entries, T18), d24(), u23 = false;
    }
    function Z7() {
      a25.entries.length && (u23 = true, a5(a25.entries, (t24, n22) => C17({ entry: t24, index: [-1] })), a25.entries = [], _13(), d24(), u23 = false);
    }
    return {
      on: W7,
      insertEntries: H10,
      findEntries: L12,
      removeEntries: Q8,
      sortEntries: V5,
      updateEntry: G10,
      replaceEntry: J8,
      moveEntry: K8,
      set entries(t24) {
        if (!(!u(t24) || a25.entries === t24)) {
          if (!t24.length) {
            Z7();
            return;
          }
          if (!a25.entries.length) {
            Y10(t24);
            return;
          }
          X4(t24);
        }
      },
      get entries() {
        return a25.entries;
      },
      destroy() {
      }
    };
  }

  // node_modules/filepond/esm/utils/number.js
  var a18 = {};
  function u15(m19, t24) {
    let r24, e22;
    const o32 = o3(t24) ? t24 : u(t24) ? t24.join(",") : x2();
    if (a18[o32])
      [r24, e22] = a18[o32];
    else {
      const n22 = new Intl.NumberFormat(t24);
      r24 = n22.format(1337).replace(/\d/g, ""), e22 = n22.format(1.5).replace(/\d/g, ""), a18[o32] = [r24, e22];
    }
    return parseFloat(m19.trim().split(r24).join("").replace(e22, "."));
  }

  // node_modules/filepond/esm/utils/file.js
  var f13 = {
    B: 0,
    // B
    K: 1,
    // KB
    M: 2,
    // MB
    G: 3,
    // GB
    T: 4,
    // TB
    P: 5,
    // PB
    E: 6,
    // EB
    Z: 7,
    // ZB
    Y: 8
    // YB
  };
  var y11 = Object.keys(f13);
  var F11 = ["name", "size", "type", "lastModified"];
  function b12(t24, e22) {
    F11.forEach((n22) => {
      e22[n22] = t24[n22];
    });
  }
  function A14(t24, e22) {
    return new File([t24], e22, { type: t24.type, lastModified: t24.lastModified });
  }
  function I12(t24) {
    return t24.trim().replace(/[<>:;,"/\\|?*\x00-\x1F]/gi, "");
  }
  function S13(t24) {
    return o3(t24) ? /(?:\.([^.]+))?$/.exec(t24)?.[0] : void 0;
  }
  function P9(t24) {
    return o3(t24) ? t24.replace(/\.[^/.]+$/, "") : void 0;
  }
  var M9 = { plain: "txt" };
  function z7(t24, e22 = {}) {
    if (o3(t24) && t24.length) {
      const n22 = (t24.match(/\/(?:x-)?([0-9a-z]+)(?:-compressed)?/i) || [])[1];
      if (n22)
        return `.${{ ...M9, ...e22 }[n22] || n22}`;
    }
  }
  function _11(t24) {
    return new File([t24], t24.name, { type: t24.type, lastModified: t24.lastModified });
  }
  function G4(t24, e22) {
    return new File([t24], t24.name, {
      type: e22.type ? e22.type : t24.type,
      lastModified: e22.lastModified ? e22.lastModified : t24.lastModified
    });
  }
  function $7(t24, e22, n22) {
    const { type: o32 = t24.type, lastModified: i21 = (/* @__PURE__ */ new Date()).getTime() } = n22 ?? {};
    return new File([t24], e22, {
      type: o32,
      lastModified: i21
    });
  }
  function N7(t24, e22) {
    const { locale: n22 = void 0 } = {};
    if (m(t24))
      return t24;
    const o32 = (t24.match(/[\d.,]+/) || [])[0];
    if (!o32)
      throw new Error(`naturalFileSizeToBytes: Invalid natural file size ${t24}`);
    const i21 = u15(o32, n22), a25 = t24.replace(o32, "").trim(), r24 = a25[1] === "i" ? 1024 : 1e3, c25 = f13[a25[0]];
    return i21 * Math.pow(r24, c25);
  }
  function U6(t24, e22) {
    const { locale: n22 = void 0, byteUnits: o32 = "mega", ...i21 } = e22 || {}, a25 = o32 === "mega", r24 = a25 ? 1e3 : 1024, c25 = t24 === 0 ? 0 : Math.floor(Math.log(t24) / Math.log(r24));
    return `${new Intl.NumberFormat(n22, {
      style: "decimal",
      maximumFractionDigits: 0,
      ...i21
    }).format(t24 / Math.pow(r24, c25))} ${y11[c25] + (a25 ? "" : "i") + (c25 > 0 ? "B" : "")}`;
  }
  function j9(t24) {
    if (!(m(t24) || !t24))
      return /i/.test(t24) ? "mebi" : "mega";
  }
  var h16 = (t24, e22) => e22.every((n22, o32) => t24[o32] === n22);
  var w9 = (t24, e22) => (n22) => h16(n22, e22) && t24;
  var u16 = "application/";
  var s17 = "image/";
  [
    [s17 + "jpeg", [255, 216, 255]],
    [s17 + "png", [137, 80, 78, 71]],
    [s17 + "gif", [71, 73, 70]],
    [s17 + "tiff", [73, 73, 42, 0]],
    [s17 + "psd", [56, 66, 80, 83]],
    [s17 + "bmp", [66, 77]],
    [u16 + "pdf", [37, 80, 68, 70]],
    [u16 + "zip", [80, 75, 4, 4]],
    [u16 + "ogg", [79, 103, 103, 83]],
    [u16 + "x-rar-compressed", [82, 97, 114, 33, 26, 7]]
  ].map((t24) => w9(...t24));
  async function p15(t24, e22 = 64) {
    if (e22 <= 0)
      throw new Error("getApproximateBlobHash: hashSize needs to be a positive non zero integer");
    const n22 = Math.round(t24.size * 0.5), o32 = Math.min(e22, t24.size), i21 = Math.floor(o32 / 2), a25 = Math.ceil(o32 / 2), r24 = t24.slice(n22 - i21, n22 + a25);
    return new Uint8Array(await r24.arrayBuffer()).join("");
  }
  async function D10(t24, e22, n22) {
    if (!t24 || !e22)
      return false;
    const o32 = await p15(t24, n22), i21 = await p15(e22, n22);
    return o32 === i21;
  }

  // node_modules/filepond/esm/utils/url.js
  function o23(n22 = "") {
    return r12(n22).pathname.split("/").pop();
  }
  function r12(n22) {
    return A2(n22) ? n22 instanceof URL ? n22 : new URL(n22) : new URL(n22, location?.href);
  }

  // node_modules/filepond/esm/elements/FilePondInput/createFilePondEntryTree.js
  function U7(e22) {
    const { beforeInsertEntries: i21, getIgnoredEntryPatterns: t24 = () => f } = e22 || {};
    return xt({
      // allows limiting the total entries added
      beforeInsertEntries: i21,
      // formats the entry so all entries in the dataset follow the same data structure
      beforeOnboardEntry(r24) {
        const n22 = { ignoredEntryPatterns: t24() };
        return E8(r24, n22) ? d19(r24, n22) : false;
      },
      // makes modifications to the props the entry is updated with
      beforeUpdateEntryWithProps(r24, n22, o32) {
        if (M(r24) && o32 && b12(n22.file, n22), n22.extensionState) {
          const g12 = Object.values(
            n22.extensionState
          );
          for (const { status: s23 } of g12)
            s23 && (s23.values = s23.values ?? null, s23.progress = m(s23.progress) ? s23.progress : null);
        }
      }
    });
  }
  function v12(e22) {
    return o3(e22) || c2(e22) || P(e22) || l3(e22);
  }
  function E8(e22, i21) {
    const { ignoredEntryPatterns: t24 = f } = i21 || {};
    if (o3(e22) || M(e22)) {
      const r24 = o3(e22) ? o23(e22) ?? "" : e22.name ?? (a2(e22?.src) ? e22.src.name : "");
      return !b3(r24, t24);
    }
    return true;
  }
  function d19(e22, i21) {
    const t24 = v12(e22) ? { src: e22 } : { ...e22 };
    if (t24.state = h2(t24.state) ? t24.state : {}, t24.extensionState = h2(t24.extensionState) ? t24.extensionState : {}, t24.origin = t24.origin ?? "api", t24.containerId = t24.containerId ?? null, l3(t24.src))
      return t24;
    if (t24.path = t24.path ?? t24.src?.path ?? null, C(t24)) {
      const { entries: n22 } = t24;
      return t24.entries = n22.filter((o32) => E8(o32, i21)).map((o32) => d19(o32, i21)), t24;
    }
    const r24 = t24;
    return r24.file = r24.file ?? void 0, a2(r24.src) && (r24.file = r24.src), a2(r24.file) && b12(r24.file, r24), r24;
  }

  // node_modules/filepond/esm/common/console.js
  function n17(...o32) {
    console.warn(...o32);
  }

  // node_modules/filepond/esm/extensions/common/createExtension.js
  function z8(E12) {
    const { name: n22, type: i21, props: u23, factory: d24 } = E12 || {}, a25 = (c25) => {
      (!o3(n22) || !n22) && n17("Extension name missing or invalid");
      function f17(t24) {
        return t24.extensionState?.[n22] ?? {};
      }
      function p25(t24, e22) {
        return c25.updateEntry(t24, {
          extensionState: {
            [n22]: e22
          }
        });
      }
      function y16(t24, e22) {
        return p25(t24, { status: e22 });
      }
      function x16(t24) {
        return f17(t24).status ?? {};
      }
      function S18(t24, e22) {
        const { type: s23 = e16.System, code: P15 } = e22;
        return ({ lengthComputable: v19, loaded: h22, total: k10 }) => {
          t24 = y16(t24, {
            type: s23,
            code: P15,
            progress: v19 ? h22 / k10 : 1 / 0
          });
        };
      }
      let r24 = Object.entries(u23).reduce((t24, [e22, s23]) => (s23 === void 0 || (t24[e22] = s23), t24), {});
      const g12 = Object.keys(u23);
      let m19 = [];
      function b20(t24) {
        m19.push(t24), t24(o32());
      }
      const l29 = d24(
        // instance
        {
          // reference to current props so extension always has latest values
          props: r24,
          // called when props updated (when setProps called and on init)
          didSetProps: b20,
          // return name of this extension
          extensionName: n22,
          // return type of this extension
          extensionType: i21
        },
        {
          // merge extension manager with extension context
          ...c25,
          getEntryExtensionState: f17,
          setEntryExtensionState: p25,
          setEntryExtensionStatus: y16,
          getEntryExtensionStatus: x16,
          createProgressHandler: S18
        }
      );
      function j16(t24) {
        h2(t24) && (d(t24, r24) || (Object.assign(r24, t24), m19.forEach((e22) => e22(o32()))));
      }
      function o32() {
        return { ...r24 };
      }
      function O12() {
        return g12;
      }
      return w2(l29, {
        setProps: j16,
        getProps: o32,
        getPropertyKeys: O12,
        get name() {
          return n22;
        },
        destroy() {
          l29.destroy();
        }
      });
    };
    return Object.defineProperties(a25, {
      name: { value: n22, writable: false },
      type: { value: i21, writable: false }
    }), a25;
  }

  // node_modules/filepond/esm/extensions/file-input-source.js
  var L6 = z8({
    name: "FileInputSource",
    type: "source",
    props: {
      element: void 0,
      resetFilesOnAdd: false,
      insertIndex: 0,
      preventAddEntries: void 0,
      // source label and icon to use
      sourceIcon: "device",
      sourceLabel: void 0,
      // is disabled
      disabled: void 0
    },
    factory: ({ didSetProps: u23, props: d24 }, { insertEntries: f17, removeEntries: m19, setExtensionState: p25 }) => {
      let i21, e22, s23, r24;
      function a25() {
        const { insertIndex: t24, resetFilesOnAdd: o32 } = d24;
        s23 && m19(s23);
        const n22 = e2(Array.from(e22.files ?? []), (c25) => ({
          src: c25,
          origin: "input"
        }));
        s23 = n22, f17(n22, t24 > -1 ? t24 : void 0), o32 && (e22.files = new DataTransfer().files);
      }
      function l29() {
        const { sourceLabel: t24, sourceIcon: o32, disabled: n22 } = d24, c25 = !e22.hasAttribute("data-readonly");
        p25({
          source: c25 ? {
            type: "browse",
            label: t24,
            icon: o32,
            disabled: n22,
            onclick: () => {
              e22.click();
            }
          } : void 0
        });
      }
      return u23(({ element: t24, preventAddEntries: o32 }) => {
        if (!t24)
          return;
        const n22 = k5(t24);
        n22 || n17(`FileInputSource: HTMLInputElement not found ${t24}`), e22 !== n22 && (i21?.(), i21 = void 0, r24 || (r24 = new MutationObserver(() => {
          l29();
        })), r24.disconnect(), r24.observe(n22, { attributeFilter: ["data-readonly"] }), e22 = n22), e22.disabled = o32, i21 = e22 ? O9(e22, "change", a25) : t7, e22.files?.length || Promise.resolve().then(a25), l29();
      }), {
        destroy() {
          r24?.disconnect(), i21?.();
        }
      };
    }
  });

  // node_modules/filepond/esm/extensions/value-callback-store.js
  var q8 = z8({
    name: "ValueCallbackStore",
    type: "store",
    props: {
      // if the value is required or not
      required: false,
      // need to know the value key
      valueKey: "value",
      // custom function to convert entry to value for formdata
      entryToValue: void 0,
      // called when formdata object changed
      onChange: t7
    },
    factory: ({ props: a25, didSetProps: i21 }, { on: s23, getEntries: f17, setExtensionStatus: n22 }) => {
      let t24 = [];
      i21(() => {
        l29(f17());
      });
      function m19(e22) {
        const { valueKey: r24 } = a25;
        if (Object.hasOwn(e22.state, r24))
          return e22.state[r24];
        if (!(!M(e22) || !a2(e22.file)))
          return e22.file;
      }
      function l29(e22) {
        const { required: r24, onChange: p25, entryToValue: y16 = m19 } = a25, o32 = y(e22.map(y16));
        t24.length && R(t24, o32) || (t24 = o32, r24 && !o32.length ? n22({
          type: e16.Error,
          code: "VALIDATION_INVALID_EMPTY",
          meta: { flag: "valueMissing" }
        }) : n22({
          type: e16.System,
          code: "VALIDATION_COMPLETE"
        }), p25(o32));
      }
      const c25 = s23("updateEntries", s16(l29));
      return {
        destroy: () => {
          t24.length = 0, c25();
        }
      };
    }
  });

  // node_modules/filepond/esm/elements/FilePondInput/index.css.js
  var t8 = ":host{-webkit-font-smoothing:antialiased;display:inline-block;position:relative;isolation:isolate;line-height:var(--default-line-height, 1.5);font-family:var(--default-font-family, inherit);min-height:1px}:host slot:not([data-has-children]){display:none}:host button{color:currentColor}:host #aria-status{clip:rect(0 0 0 0);clip-path:inset(50%);height:1px;overflow:hidden;position:absolute;white-space:nowrap;width:1px}:host(:disabled){-webkit-user-select:none;user-select:none}";

  // node_modules/filepond/esm/elements/FilePondInput/index.js
  var S14 = [
    // customError
    "customError",
    // if accept is mismatched
    "typeMismatch",
    // some min range exceeded
    "rangeUnderflow",
    // some max range exceeded
    "rangeOverflow",
    // if is required and value is missing
    "valueMissing"
  ];
  function $8(n22) {
    const { nodeType: t24, nodeValue: e22, nodeName: i21 } = n22;
    return t24 === 3 ? (e22 || "").trim().length > 0 : t24 === 1 && i21 === "INPUT" ? !/hidden|file/.test(n22.type) : true;
  }
  function G5(n22) {
    return n22.some((t24) => Object.values(t24.extensionState ?? {}).some(({ status: e22 }) => e22 ? m(e22.progress) : false));
  }
  function K5(n22) {
    return n22.some((t24) => Object.values(t24.extensionState ?? {}).some(({ status: e22 }) => e22 ? e22.type === "error" : false));
  }
  function Y7(n22, t24) {
    const e22 = Array.isArray(t24) ? t24 : [t24], i21 = new FormData();
    for (const s23 of e22) {
      if (a2(s23)) {
        i21.append(n22, s23, s23.name);
        continue;
      }
      i21.append(n22, h2(s23) ? JSON.stringify(s23) : `${s23}`);
    }
    return i21;
  }
  var H7 = ["required", "name", "id"];
  var A15 = ["disabled", "accept", "capture", "webkitdirectory"];
  var F12 = ["disabled", "required", "webkitdirectory"];
  var ht = class extends r3 {
    /** FilePond element shadowRoot */
    #l;
    /** Div element that wraps styleable children */
    #n;
    /** FilePond element slot */
    #o;
    /** This Has a reference to the element form internals */
    #i;
    /** Source input */
    #s;
    /** Browse button, we use a separate browse button so the input doesn't show the "file chosen" or "file name", we'll render our own file list. */
    #u = "[data-browse]";
    /** No browse state */
    #c = false;
    /** FilePond extension manager reference */
    #e;
    /** Holds the current extension set after someone has called .extensions = [...] */
    #d;
    /** FilePond core instance reference */
    #t;
    /** Locale object reference */
    #r = void 0;
    /** File patterns to ignore */
    #p = f;
    /** Holds Names of extensions we've currently set up proxies for */
    #f = [];
    /**
     * Holds default entries as set by developer to .entries, we use this so we can reset to initial
     * state when reset is clicked
     */
    #y = null;
    /** Holds references to event subscriptions so we can more easily unsub */
    #h = [];
    //#region getters and setters for <file-pond> custom element attributes
    /** Returns a reference to the shadow root element */
    get _root() {
      return this.#n;
    }
    /** Returns a reference to the slot element */
    get _slot() {
      return this.#o;
    }
    /** Attributes being observed for changes */
    static get observedAttributes() {
      return [
        "value",
        "readonly",
        "required",
        "webkitdirectory",
        "capture",
        "accept",
        "nobrowse",
        //
        // apart from 'max-files' these are convenience attributes for validation extensions
        //
        "min-files",
        "max-files",
        "min-size",
        "max-size",
        "min-list-size",
        "max-list-size"
        //
        // the root doesn't have the 'multiple' attribute it uses 'min-files' / 'max-files'
        //
        //
        // changes to 'disabled' attribute are handled by `formDisabledCallback`
        //
      ];
    }
    /** Called when attributes are changed, added, removed, or replaced */
    attributeChangedCallback(t24, e22, i21) {
      if (t24 === "value") {
        this.value = `${i21}`;
        return;
      }
      this.#b(t24, i21), this.#x(t24, i21), this.#S(t24, i21);
    }
    /** Syncs attribute to internal element state */
    #b(t24, e22) {
      if (t24 === "nobrowse") {
        J4(this.#s, "data-readonly", o3(e22));
        return;
      }
      if (t24 === "max-files") {
        const i21 = parseInt(e22, 10);
        this.#t.entries.length > i21 && (this.#t.entries = this.#t.entries.toSpliced(i21)), this.#s.multiple = i21 !== 1, this.#a(), this.checkValidity();
        return;
      }
    }
    /** Syncs file-pond interaction attributes (attributes that impact file system file selection UX) to source input attributes */
    #x(t24, e22) {
      if (A15.includes(t24)) {
        if (F12.includes(t24)) {
          J4(this.#s, t24, e22 === true || e22 === "");
          return;
        }
        G3(this.#s, t24, e22);
      }
    }
    /** Looks up the extension(s) linked to this attribute and assigns the matched props */
    #S(t24, e22) {
      const i21 = m2(t24);
      e22 = F12.includes(t24) && e22 === "" ? true : e22, this.#e.propagateExtensionProperty(i21, e22);
    }
    /** Disable the field and sets the disabled attribute */
    set disabled(t24) {
      J4(this, "disabled", t24);
    }
    /** Gets the field disabled state */
    get disabled() {
      return !!S12(this, "disabled");
    }
    /** Set the field webkitdirectory state */
    set webkitdirectory(t24) {
      J4(this, "webkitdirectory", t24);
    }
    /** Gets the field webkitdirectory state */
    get webkitdirectory() {
      return !!S12(this, "webkitdirectory");
    }
    /** Toggle the field multiple state */
    set multiple(t24) {
      t24 && this.maxFiles === 1 && (this.maxFiles = 1 / 0), !t24 && this.maxFiles !== 1 && (this.maxFiles = 1);
    }
    /** Gets the field multiple state */
    get multiple() {
      return this.maxFiles !== 1;
    }
    /**
     * Set field as readonly. Only for situations where FilePond has initial files and those files
     * should be posted. The `readonly` attribute isn't supported on a file input element as it
     * cannot have an initial value.
     */
    set readOnly(t24) {
      J4(this, "readonly", t24);
    }
    /** Gets the field readonly state */
    get readOnly() {
      return !!S12(this, "readonly");
    }
    /** Set field as required */
    set required(t24) {
      J4(this, "required", t24);
    }
    /** Gets the field required state */
    get required() {
      return !!S12(this, "required");
    }
    /** Accepted files setter https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/accept */
    set accept(t24) {
      G3(this, "accept", t24);
    }
    /** Returns the current value of accept */
    get accept() {
      return S12(this, "accept");
    }
    /** Ignored files */
    set ignoredEntryPatterns(t24) {
      this.#p = u(t24) ? t24.filter(E) : f, this.#e.propagateExtensionProperty("ignoredEntryPatterns", t24);
    }
    /** Toggle browse button */
    set noBrowse(t24) {
      O(t24) && (this.#c = !!t24, this.#g());
    }
    /** Returns the current browse button state */
    get noBrowse() {
      return this.#c;
    }
    #g() {
      this.isConnected && J4(this, "nobrowse", this.#c);
    }
    /** Min file size setter, accepts a number of bytes or a natural filesize string like 1MB */
    set minSize(t24) {
      G3(this, "min-size", t24);
    }
    /** Returns the currently set min file size */
    get minSize() {
      return W2(this, "min-size");
    }
    /** Max file size setter, accepts a number of bytes or a natural filesize string like 1MB */
    set maxSize(t24) {
      G3(this, "max-size", t24);
    }
    /** Returns the currently set max file size */
    get maxSize() {
      return W2(this, "max-size");
    }
    /** Min total file size setter, accepts a number of bytes or a natural filesize string like 1MB */
    set minListSize(t24) {
      G3(this, "min-list-size", t24);
    }
    /** Returns the currently set min total file size */
    get minListSize() {
      return W2(this, "min-list-size");
    }
    /** Max total file size setter, accepts a number of bytes or a natural filesize string like 1MB */
    set maxListSize(t24) {
      G3(this, "max-list-size", t24);
    }
    /** Returns the currently set max total file size */
    get maxListSize() {
      return W2(this, "max-list-size");
    }
    /** Min total entries setter, an integer, defaults to `0` */
    set minFiles(t24) {
      G3(this, "min-files", t24);
    }
    /** Returns the currently set min total entries */
    get minFiles() {
      return parseInt(this.getAttribute("min-files") ?? "0", 10);
    }
    /** Max total entries setter, an integer, defaults to `Infinity` */
    set maxFiles(t24) {
      t24 === 1 / 0 ? this.removeAttribute("max-files") : G3(this, "max-files", t24);
    }
    /** Returns the currently set max total entries */
    get maxFiles() {
      const t24 = this.getAttribute("max-files");
      return t24 ? parseInt(t24, 10) : 1 / 0;
    }
    //#endregion
    //#region Element properties
    /** Set the current entries */
    set entries(t24) {
      this.#t.entries = t24;
    }
    /** Returns a `structuredClone` of the current entries array */
    get currentEntries() {
      return this.#t.entries;
    }
    /** Sets the locale */
    set locale(t24) {
      this.#r = t24, this.#e.propagateExtensionProperty("locale", t24), this.#a(), this.checkValidity();
    }
    /** Returns the current locale object, so it's easier to extend or override */
    get locale() {
      return this.#r;
    }
    /** Sets custom extensions to load */
    set extensions(t24) {
      this.#d = t24, this.#e.extensions = t24;
    }
    /** Update worker url */
    set workersURL(t24) {
      this.#e.propagateExtensionProperty("workersURL", t24);
    }
    //#endregion
    //#region Element methods
    /** Opens the system file browser */
    browse() {
      this.noBrowse || (this.querySelector(this.#u)?.focus({
        preventScroll: true
      }), this.#s.click());
    }
    /** Subscribe to internal entryTree events */
    on = (t24, e22) => this.#t.on(t24, e22);
    /** Add one or more entries to the end of the list or insert them at a specific index */
    insertEntries(t24, e22) {
      return this.#t.insertEntries(t24, e22);
    }
    /** Find entries in the entry tree */
    findEntries(...t24) {
      return this.#t.findEntries(...t24);
    }
    /** Find entries in the entry tree */
    removeEntries(...t24) {
      return this.#t.removeEntries(...t24);
    }
    /** Sorts the entry tree using the passed sorting function */
    sortEntries(t24) {
      this.#t.sortEntries(t24);
    }
    /** Update an entry */
    updateEntry(t24, ...e22) {
      this.#t.updateEntry(t24, ...e22);
    }
    /** Update an entry state */
    updateEntryState(t24, ...e22) {
      this.#t.updateEntry(t24, {
        state: e22
      });
    }
    /** Move entry from current location to new index */
    moveEntry(t24, e22) {
      return this.#t.moveEntry(t24, e22);
    }
    /** Replace entry with one or more entries */
    replaceEntry(t24, ...e22) {
      return this.#t.replaceEntry(t24, ...e22);
    }
    //#endregion
    /** Called when the custom element is created */
    constructor(t24) {
      super();
      const { styles: e22 = [] } = t24 || {};
      this.#l = this.attachShadow({ mode: "open", delegatesFocus: true }), this.#l.adoptedStyleSheets = [t8, ...e22].map(X2), this.#n = z6("div"), this.#n.tabIndex = -1, this.#l.append(this.#n), this.#o = z6("slot"), this.#o.addEventListener("slotchange", () => {
        this.#E(), J4(
          this.#o,
          "data-has-children",
          !!this.#o.assignedNodes().filter($8).length
        );
      }), this.#n.append(this.#o), this.#s = z6("input", {
        type: "file",
        "aria-hidden": true,
        hidden: true,
        multiple: true,
        tabIndex: -1
      }), this.#n.prepend(this.#s), this.#i = this.attachInternals(), this.#t = U7({
        // files to ignore
        getIgnoredEntryPatterns: () => this.#p,
        // handles one or multiple files state
        beforeInsertEntries: (i21, s23) => this.maxFiles < 1 / 0 && s23.length + i21.length > this.maxFiles ? i21.toSpliced(this.maxFiles - s23.length) : i21
      }), this.#e = Z({ entryTree: this.#t }), this.#e.on("setExtensions", ({ extensionNames: i21 }) => {
        this.#f.filter((s23) => !i21.includes(s23)).forEach((s23) => {
          delete this[s23];
        }), i21.forEach((s23) => {
          Object.defineProperty(this, s23, {
            // getter / setter
            set(f17) {
              this.#e.setExtensionProperties(s23, f17);
            },
            get() {
              return this.#e.getExtensionProperties(s23);
            },
            // so we can delete this proxy later
            configurable: true
          });
        }), this.#f = i21, this.checkValidity();
      }), this.#e.on("updateExtensionState", () => {
        this.checkValidity();
      }), this.#t.on(
        "updateEntries",
        s16(() => {
          this.locale && this.#a();
        })
      ), this.#e.extensions = [L6, q8];
    }
    // This updates the aria-description attribute.
    // It describes the element similar to how other input elements are described(label_name: field type, role, validation state)
    #a() {
      if (!this.isConnected)
        return;
      const t24 = this.#t.entries.length, e22 = {
        multiple: `${this.multiple}`,
        name: t24 === 1 ? this.#t.entries[0].name || "Untitled" : null,
        count: t24,
        maxFiles: this.maxFiles,
        maxFilesUnit: "unitFiles"
      };
      if (!this.#r)
        return;
      const i21 = t24 === 0 ? "ariaNoEntries" : t24 === 1 ? "ariaSingleEntry" : "ariaMultipleEntries", s23 = [
        // field status
        l15(this.#r[i21], e22, this.#r),
        // current validation message
        this.validationMessage,
        // is required?
        this.required ? this.#r.ariaRequired : false
      ];
      this.setAttribute("aria-description", y(s23).join(", "));
    }
    #E() {
      const t24 = this.#o.assignedElements({ flatten: true }).filter((i21) => i21.matches('input[type="file"]')), e22 = [...H7, ...A15];
      for (const i21 of e22) {
        const s23 = Q4(i21, ...t24, this);
        s23 !== void 0 && (this[i21] = s23);
      }
      t24.length && (this.multiple = !!Q4("multiple", ...t24)), t24.forEach((i21) => i21.remove());
    }
    /** Called each time the element is added to the document */
    connectedCallback() {
      this.#E(), this.#g(), this.#a(), this.#d && (this.#e.extensions = this.#d);
      const t24 = (e22) => {
        this.#i.setFormValue(
          e22.length > 0 ? Y7(this.name ?? "filepond", e22) : null
        ), this.checkValidity(), B8(this, "change");
      };
      this.#e.setExtensionProperties("FileInputSource", {
        element: this.#s,
        resetFilesOnAdd: true
      }), this.#e.setExtensionProperties("ValueCallbackStore", {
        required: this.required,
        onChange: t24
      }), this.#A(), this.#h.push(
        O9(this, "click", (e22) => {
          e22.composedPath()[0].closest(this.#u) && (e22.stopPropagation(), e22.preventDefault(), this.browse());
        }),
        // fire update events
        this.#t.on("updateEntries", () => {
          this.#e.propagateExtensionProperty(
            "preventAddEntries",
            this.currentEntries.length === this.maxFiles
          ), B8(this, "entrieschange", { detail: this.currentEntries });
        })
      ), B8(this, "connected");
    }
    /** Called each time the element is removed from the document. */
    disconnectedCallback() {
      this.#e.destroy(), this.#h.forEach((t24) => t24()), this.#h = [], B8(this, "disconnected");
    }
    //#region Form integration and validation
    /** This makes the element associable with its parent form */
    static formAssociated = true;
    /** Sets the current field name */
    set name(t24) {
      G3(this, "name", t24);
    }
    /** Returns the current field name */
    get name() {
      return this.getAttribute("name") ?? void 0;
    }
    /** Proxy for Element internals `form` getter */
    get form() {
      return this.#i.form ?? void 0;
    }
    /**
     * Sets/Updates the value of the the entry manager
     *
     * Will also remember this value for when form is reset
     */
    set value(t24) {
      let e22 = [];
      o3(t24) && (e22 = t24.split(",").map((i21) => i21.trim()).map((i21) => ({
        src: i21
      }))), this.#y = e22, this.entries = e22;
    }
    /** Proxy for `entries` getter */
    get value() {
      return this.currentEntries;
    }
    /** Sets up the field for validation */
    #A() {
      this.#h.push(
        this.#t.on(
          "updateEntries",
          s16(() => this.checkValidity())
        ),
        this.#e.on(
          "updateExtensionState",
          s16(() => this.checkValidity())
        )
      ), this.checkValidity();
    }
    /** Validates the current state of the field */
    checkValidity() {
      const { validationInvalidBusy: t24 = "", validationInvalidState: e22 = "" } = this.#r || {};
      if (G5(this.currentEntries)) {
        if (this.#i.validity.customError === true)
          return;
        this.#m({ customError: true }, l15(t24));
        return;
      }
      const i21 = {
        // add generic item state, for when an extension doesn't set a generic state on the extension manager (this allows for more extension specific error messages like "not all items have been stored")
        ...K5(this.currentEntries) ? {
          FilePondItemValidator: {
            status: {
              type: "error",
              code: "VALIDATION_INVALID_ENTRIES",
              meta: null,
              values: []
            }
          }
        } : {},
        // overwrite with specific extension states
        ...this.#e.getState()
      }, s23 = {};
      for (const { status: r24 } of Object.values(i21)) {
        if (!r24 || r24.type !== e16.Error)
          continue;
        const { flag: l29 = "customError" } = r24?.meta ?? {}, y16 = this.#r ? O7(
          {
            ...r24,
            values: {
              // error state values
              ...r24.values,
              // append input state
              multiple: this.multiple
            }
          },
          this.#r
        ) : w6(r24.code);
        s23[l29] = y16 || l15(e22) || "";
      }
      if (Object.keys(s23).length === 0)
        return this.#m();
      const k10 = y(S14.map((r24) => s23[r24])).at(
        0
      ), v19 = S14.reduce(
        (r24, l29) => (r24[l29] = !!s23[l29], r24),
        {}
      );
      return this.#m(v19, k10);
    }
    /** Sets the validity state on the element internals. Returns `true` if valid, `false` if invalid */
    #m(t24, e22) {
      let i21 = true;
      return t24 ? (this.#i.setValidity(t24, e22 || "error", this.#n), i21 = false) : this.#i.setValidity({}), this.#a(), i21;
    }
    /** Proxy for element internals `reportValidity()` method */
    reportValidity() {
      this.#i.reportValidity();
    }
    /** Proxy for element internals `validity` getter */
    get validity() {
      return this.#i.validity;
    }
    /** Proxy for element internals `validationMessage` getter */
    get validationMessage() {
      return this.#i.validationMessage;
    }
    /** Called when element or parent element (for example a `<fieldset>`) is set to disabled */
    formDisabledCallback(t24) {
      this.#e.propagateExtensionProperty("disabled", t24), this.#s.disabled = t24, [...this.querySelectorAll(this.#u)].forEach(
        (e22) => e22.disabled = t24
      );
    }
    /**
     * Called when user resets form. Resets field to initial state. The initial state is either
     * empty or set to what the developer has set to the `.entries` prop. This tries to mimic the
     * workings of `setAttribute` on default form fields.
     *
     * https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/reset
     */
    formResetCallback() {
      this.entries = this.#y ?? [];
    }
    /** Called when user returns to form with back button */
    formStateRestoreCallback(t24, e22) {
    }
    //#endregion
  };

  // node_modules/filepond/esm/elements/FilePondSvelteComponent/index-svelte.js
  var E9 = ["locale", "reducedMotionPreference", "springOptions"];
  var C13 = ["reduced-motion"];
  var A16 = class extends r3 {
    #r;
    #t;
    #e;
    #i = [];
    #o;
    #s = [];
    #n;
    /** Protected props */
    get _app() {
      return this.#t;
    }
    get _root() {
      return this.#r;
    }
    /** Attributes being observed for changes */
    static get observedAttributes() {
      return C13;
    }
    attributeChangedCallback(t24, r24, e22) {
      if (t24 === "reduced-motion") {
        Pf(this.#e).reducedMotionPreference = e22;
        return;
      }
      Pf(this.#e)[t24] = e22;
    }
    constructor(t24, r24) {
      super();
      const { styles: e22 = [], properties: c25 = [], methods: d24 = [], events: u23 = [] } = r24 || {};
      this.#n = t24, this.#r = this.attachShadow({ mode: "open" }), this.#r.adoptedStyleSheets = y(e22).map(X2), this.#e = ue(b7({
        // this cannot be a $state.raw because then the Svelte component doesn't respond to prop updates
        root: this,
        springOptions: void 0,
        locale: void 0,
        reducedMotionPreference: this.getAttribute("reduced-motion") || "auto"
      })), [
        .../* @__PURE__ */ new Set([...E9, ...c25])
      ].forEach((s23) => {
        Object.defineProperty(this, s23, {
          get() {
            return Pf(this.#e)[s23];
          },
          set(i21) {
            Pf(this.#e)[s23] = i21;
          }
        });
      }), Object.defineProperties(this, d24.reduce(
        (s23, i21) => (s23[i21] = {
          value: function(...n22) {
            if (!this.#t) {
              this.#i.push([i21, n22]);
              return;
            }
            return this.#t[i21](...n22);
          },
          writable: false,
          configurable: false
        }, s23),
        {}
      )), this.#o = u23;
    }
    addListener(t24, r24) {
      if (!this._root.children[0])
        return;
      const e22 = O9(this._root.children[0], t24, r24);
      return this.#s.push(e22), e22;
    }
    connectedCallback() {
      this.#t || (this.#t = O6(this.#n, { target: this.#r, props: Pf(this.#e) }), this.#o.forEach((t24) => {
        const r24 = O9(this._root.children[0], t24, (e22) => {
          B8(this, t24, { bubbles: true, detail: e22.detail });
        });
        this.#s.push(r24);
      }), this.#i.forEach(([t24, r24]) => {
        this.#t[t24](...r24);
      }), this.#i.length = 0, this.dispatchEvent(new CustomEvent("connected")));
    }
    disconnectedCallback() {
      this.#s.forEach((t24) => t24()), this.#s.length = 0, this.#t && (Q3(this.#t), this.#t = null), this.dispatchEvent(new CustomEvent("disconnected"));
    }
  };

  // node_modules/filepond/esm/vendor/svelte/src/internal/client/dom/elements/bindings/window.js
  function w10(i21, o32) {
    l10(window, ["resize"], () => m4(() => o32(window[i21])));
  }

  // node_modules/filepond/esm/elements/attachments/drag-area.js
  function Z5(C17 = {}) {
    const {
      disabled: G10 = false,
      grabTimeout: P15 = 300,
      grabIgnoreMoveDistance: U12 = 5,
      itemSelector: M14 = "li"
    } = C17, g12 = document.documentElement;
    return (i21) => {
      if (G10)
        return;
      let b20 = false;
      const A20 = O9(
        g12,
        "touchmove",
        (t24) => {
          !t24.cancelable || !b20 || t24.preventDefault();
        },
        {
          passive: false
        }
      );
      let n22, o32, c25, u23, h22, v19, d24, a25, f17, r24, D16, w17;
      const T18 = (t24) => {
        b20 = false, i21.releasePointerCapture(t24.pointerId), v19 = void 0, d24 = void 0, D16 = void 0, a25 = void 0, f17 = void 0, r24 = void 0, clearTimeout(h22), n22 = n22 && n22(), o32 = o32 && o32(), c25 = c25 && c25(), setTimeout(() => {
          u23 = u23 && u23();
        }, 0);
      }, m19 = (t24) => {
        if (f17 = o22(t24.clientX, t24.clientY), !a25 || !r24)
          return;
        const e22 = o22(
          f17.x - a25.x,
          f17.y - a25.y
        );
        D16 = o22(
          e22.x - r24.x,
          e22.y - r24.y
        ), r24 = e22;
      }, l29 = (t24) => {
        const e22 = {
          id: v19,
          element: d24,
          translation: { ...r24 },
          offset: { ...w17 },
          startPosition: { ...a25 },
          viewPosition: { ...f17 },
          vector: { ...D16 }
        }, x16 = C17[`on${t24}`] ?? t7;
        x16 && x16(e22), B8(i21, t24, {
          detail: e22
        });
      };
      function L12(t24) {
        return t24.target?.closest(M14);
      }
      function q12(t24) {
        const { target: e22 } = t24;
        if (!j(e22) || !i21.contains(e22))
          return false;
        const Y10 = t24.composedPath().shift();
        return !/input|select|textarea|button/i.test(Y10.nodeName);
      }
      const F14 = (t24) => {
        if (t24.button !== 0 || !q12(t24) || (d24 = L12(t24), !d24))
          return;
        a25 = o22(t24.clientX, t24.clientY);
        const e22 = d24.getBoundingClientRect();
        if (w17 = o22(a25.x - e22.x, a25.y - e22.y), r24 = o22(), m19(t24), l29("itemgrabattempt"), o32 && o32(), o32 = O9(g12, "pointerup", y16), n22 && n22(), n22 = O9(g12, "pointermove", y16), P15 <= 0) {
          E12(t24.pointerId);
          return;
        }
        clearTimeout(h22), h22 = setTimeout(() => {
          E12(t24.pointerId);
        }, P15);
      }, y16 = (t24) => {
        m19(t24), !(t24.type === "pointermove" && r24 && v9(r24) < U12 * U12) && (o32 && o32(), n22 && n22(), l29("itemgrabcancel"), T18(t24));
      }, E12 = (t24) => {
        b20 = true, i21.setPointerCapture(t24), o32 && o32(), o32 = O9(i21, "pointerup", I18), n22 && n22(), n22 = O9(i21, "pointermove", S18), c25 && c25(), c25 = O9(i21, "pointercancel", R12), u23 && u23(), u23 = O9(window, "pointerup", W7), v19 = g2(), l29("itemgrab");
      }, R12 = (t24) => {
        t24.preventDefault(), m19(t24), l29("itemdragcancel"), T18(t24);
      }, S18 = s16(
        (t24) => {
          m19(t24), l29("itemdrag");
        },
        {
          beforeDebounce: (t24) => {
            t24.preventDefault(), t24.stopPropagation();
          },
          // can't push forward events
          runLast: false
        }
      ), I18 = (t24) => {
        t24.preventDefault(), m19(t24), l29("itemdrop"), T18(t24);
      }, W7 = (t24) => {
        v19 && I18(t24);
      }, X4 = O9(i21, "pointerdown", F14);
      return () => {
        A20(), X4();
      };
    };
  }

  // node_modules/filepond/esm/elements/attachments/drop-area.js
  function U8(u23 = {}) {
    const { disabled: m19, willAcceptDrop: g12 } = u23;
    return (D16) => {
      let s23 = 0, p25, r24, i21, n22, d24, c25;
      const E12 = () => {
        s23 = 0, r24 = void 0, i21 = void 0, d24 = void 0, n22 = void 0;
      }, l29 = (t24) => {
        if (i21 = o22(t24.clientX, t24.clientY), !r24 || !n22)
          return;
        const e22 = o22(
          i21.x - r24.x,
          i21.y - r24.y
        );
        d24 = o22(
          e22.x - n22.x,
          e22.y - n22.y
        ), n22 = e22, c25 = {
          clientX: t24.clientX,
          clientY: t24.clientY,
          type: t24.type
        };
      };
      function f17(t24 = null) {
        return {
          id: p25,
          element: void 0,
          translation: { ...n22 },
          offset: o22(0, 0),
          startPosition: { ...r24 },
          viewPosition: { ...i21 },
          vector: { ...d24 },
          dataTransfer: t24
        };
      }
      const a25 = (t24, e22) => {
        if (m19)
          return;
        const v19 = f17(e22);
        (u23[`on${t24}`] ?? t7)(v19), B8(D16, t24, {
          detail: v19
        });
      }, h22 = (t24) => {
        t24.preventDefault(), !(s23++ > 0) && (p25 = g2(), n22 = o22(), r24 = o22(t24.pageX, t24.pageY), l29(t24), a25("itemdragin"));
      }, b20 = (t24) => {
        t24.preventDefault(), !(--s23 > 0) && (l29(t24), a25("itemdragout"));
      }, P15 = s16(
        (t24) => {
          c25 && d(c25, t24) || (l29(t24), a25("itemdrag"));
        },
        {
          beforeDebounce: (t24) => {
            t24.preventDefault(), t24.stopPropagation();
          },
          // can't push forward events
          runLast: false
        }
      ), x16 = Object.entries({
        // enter and leave drop area
        dragenter: h22,
        dragleave: b20,
        // handle dragover only (drag pageX and pageY is 0 on Firefox)
        dragover: P15,
        // a file was dropped
        drop: (t24) => {
          const e22 = t24.defaultPrevented;
          l29(t24), g12?.(f17(t24.dataTransfer)) && t24.preventDefault(), e22 ? a25("itemdropcancel") : a25("itemdrop", t24.dataTransfer), E12();
        }
      }).map(
        ([t24, e22]) => O9(document.documentElement, t24, e22)
      );
      return () => {
        x16.forEach((t24) => t24());
      };
    };
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/contexts/appContext.js
  var t9 = {};
  function r13(e22) {
    g5(t9, e22);
  }
  function x8() {
    return d8(t9);
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/contexts/dragContext.js
  var t10 = {};
  function x9(e22) {
    g5(t10, e22);
  }
  function g11() {
    return d8(t10);
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/contexts/dropContext.js
  var t11 = {};
  function x10(o32) {
    g5(t11, o32);
  }
  function p16() {
    return d8(t11);
  }

  // node_modules/filepond/esm/elements/common/dragDrop.js
  function T13(o32, t24, f17, m19) {
    if (!o32)
      return -1;
    const s23 = o32.closest("ul");
    if (!s23)
      return -1;
    const l29 = Array.from(s23.children), e22 = S9(l29, t24, m19), n22 = e22 ? l29.indexOf(e22) : -1, r24 = o32.getBoundingClientRect(), d24 = c19(r24);
    return m11(f17, t24, d24) ? l29.indexOf(o32) : n22;
  }
  function b13(o32, t24, f17, m19) {
    const s23 = Array.from(o32.querySelectorAll("ul"));
    if (!s23.length)
      return -1;
    const l29 = S9(s23, t24, m19);
    if (!l29)
      return -1;
    const e22 = Array.from(l29.children);
    if (!e22.length)
      return -1;
    const n22 = S9(e22, t24, m19), r24 = e22.find((c25) => c25.dataset.placeholder === ""), d24 = r24 ? e22.indexOf(r24) : -1;
    if (!r24) {
      const c25 = e22.indexOf(n22), u23 = n22.getBoundingClientRect(), x16 = d12(u23), R12 = c19(u23);
      return e22.every((y16) => y16.getBoundingClientRect().x === u23.x) ? t24.y > R12.y ? c25 + 1 : c25 : c25 === e22.length - 1 && (t24.x > x16.right || t24.y > x16.bottom) ? c25 + 1 : c25;
    }
    if (n22 === r24)
      return d24;
    const I18 = r24.getBoundingClientRect(), h22 = c19(I18);
    if (m11(f17, t24, h22))
      return d24;
    const C17 = n22.getBoundingClientRect(), p25 = c19(C17);
    return m11(f17, t24, p25) ? e22.indexOf(n22) : d24;
  }

  // node_modules/filepond/esm/utils/keyboard.js
  function t12(r24) {
    return [" ", "Enter"].includes(r24.key);
  }
  function n18(r24) {
    return r24.key === "Escape";
  }
  function o24(r24) {
    return r24.key === "Tab";
  }
  function i16(r24) {
    return r24.key.startsWith("Arrow");
  }
  var e17 = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };
  function c20(r24) {
    return e17[r24.key];
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/index-svelte.js
  var lr = A10('<div class="root" role="group"><!> <div role="status" aria-live="polite" class="implicit"> </div></div>');
  function Jr(Pe, i21) {
    C4(i21, true);
    let W7 = er(i21, "disabled", 3, false), X4 = er(i21, "assets", 19, () => ({})), N13 = er(i21, "locale", 19, () => ({})), _e2 = er(i21, "template", 19, () => []), re3 = er(i21, "propResourceMap", 19, () => ({ title: "locale", label: "locale", icon: "assets" })), ne = er(i21, "drag", 3, true), Ne2 = er(i21, "dragGrabTimeout", 3, 100), Fe2 = er(i21, "dragDetachMargin", 3, 40), ie = er(i21, "dragSafetyMargin", 3, 80), oe5 = er(i21, "drop", 3, true), Ge = er(i21, "dropRoot", 3, void 0), ae2 = er(i21, "dropPadding", 3, 20), Ke = er(i21, "entryAnimationOriginMap", 19, () => ({})), Be2 = er(i21, "entryAnimationProps", 19, () => ({})), se = er(i21, "entryAnimationStaggerInterval", 3, 50), Le = er(i21, "beforeRenderNode", 3, s13), Ue2 = er(i21, "byteUnits", 3, void 0);
    const de2 = R6(), z12 = we(() => y10(de2.current, i21.reducedMotionPreference)), ze = 50;
    let g12 = ue(void 0), ue4 = ue(void 0), J8 = ue(void 0), y16 = ue([]), h22 = ue([]), f17 = ue({}), ce3 = ue(0), le = ue(0);
    const je2 = we(() => ({
      top: 0,
      right: Pf(ce3),
      bottom: Pf(le),
      left: 0
    })), o32 = b7({
      setEntries: fe4,
      insertEntries: t7,
      removeEntries: t7,
      updateEntry: t7,
      setEntryExtensionState: t7,
      getEntryExtensionState: () => ({}),
      pushTask: t7,
      abortTask: t7
    });
    function Ve(e22) {
      o32.setEntries = e22;
    }
    function qe2(e22) {
      o32.insertEntries = e22;
    }
    function He(e22) {
      o32.removeEntries = e22;
    }
    function We3(e22) {
      o32.updateEntry = e22;
    }
    function Xe(e22) {
      o32.getEntryExtensionState = e22;
    }
    function Je2(e22) {
      o32.setEntryExtensionState = e22;
    }
    function Qe(e22) {
      o32.pushTask = e22;
    }
    function Ye(e22) {
      o32.abortTask = e22;
    }
    function fe4(e22) {
      e22 && X(y16, e22);
    }
    function Ze(e22) {
      const r24 = Ke()[e22.origin];
      r24 && F14(e22, r24, { stagger: se() });
    }
    function $e({ entry: e22, index: r24 }) {
      r24[0] !== -1 && (tt2(e22, r24[0]), F14(e22, "fall", {
        stagger: se(),
        oncomplete: () => {
          me2(() => {
            rt3(e22.id);
          });
        }
      }));
    }
    function me2(e22) {
      setTimeout(
        () => {
          e22();
        },
        0
      );
    }
    function et2(e22) {
      Pf(m19) && B8(Pf(m19), "placeholderchange", { detail: e22 || null });
    }
    function tt2(e22, r24) {
      X(h22, [...Pf(h22), { index: r24, entry: e22 }]);
    }
    function rt3(e22) {
      X(h22, Pf(h22).filter(({ entry: r24 }) => r24.id !== e22));
    }
    const nt = we(() => Math.max(Pf(h22).length, Pf(y16).length));
    Fn(() => {
      B8(Pf(m19), "entrieschange", { detail: Pf(nt) });
    });
    const ge3 = {};
    function F14(e22, r24, s23) {
      if (!e22)
        return;
      const { stagger: A20, oncomplete: E12, retain: M14 = false } = s23 ?? {};
      if (Pf(z12)) {
        E12 && E12();
        return;
      }
      if (Pf(f17)[e22.id]?.animation === r24)
        return;
      if (Object.keys(Pf(f17)).length > ze) {
        E12 && E12();
        return;
      }
      let C17 = false, K8 = false, D16 = 0;
      if (m(A20)) {
        const x16 = ge3[r24] || 0, p25 = Date.now();
        if (x16 + A20 > p25) {
          const L12 = p25 - x16;
          D16 = A20 - L12;
        }
        ge3[r24] = p25 + D16;
      }
      let w17;
      const B14 = {
        entry: e22,
        animation: r24,
        oncancel: () => {
          C17 || !w17 || (C17 = true, clearTimeout(w17), Hf(() => {
            pe2(e22, r24);
          }), E12 && E12());
        },
        oncomplete: () => {
          K8 || (K8 = true, M14 || Hf(() => {
            pe2(e22, r24);
          }), E12 && E12());
        }
      };
      X(f17, {
        ...Pf(f17),
        [e22.id]: { ...B14, delayed: D16 > 0 }
      }), D16 > 0 && (w17 = setTimeout(
        () => {
          X(f17, {
            ...Pf(f17),
            [e22.id]: { ...B14, delayed: false }
          });
        },
        D16
      ));
    }
    function it(e22) {
      for (const r24 of Object.values(Pf(f17)))
        if (e22 === r24.animation)
          return r24.entry;
      return null;
    }
    function pe2(e22, r24) {
      Pf(f17)[e22.id]?.animation === r24 && (delete Pf(f17)[e22.id], X(f17, { ...Pf(f17) }));
    }
    r13({
      get reduceMotion() {
        return Pf(z12);
      },
      get enableDrag() {
        return ne();
      },
      get locale() {
        return N13();
      },
      get assets() {
        return X4();
      },
      get resources() {
        return { locale: N13(), assets: X4() };
      },
      get springOptions() {
        return i21.springOptions;
      },
      get propResourceMap() {
        return re3();
      },
      get retainedEntries() {
        return Pf(h22);
      },
      get animatedEntries() {
        return Pf(f17);
      },
      get entryAnimationProps() {
        return Be2();
      },
      // so others can know of the placeholder rectangle location
      updateEntryPlaceholderRect: et2,
      // copy over AppCallbacks to AppContext
      ...Object.keys(o32).reduce(
        (e22, r24) => (e22[r24] = (...s23) => o32[r24](...s23), e22),
        {}
      )
    });
    let j16 = ue(void 0);
    function ot2(e22) {
      X(j16, l19(e22));
    }
    let m19 = ue(void 0), a25 = ue(void 0);
    const ye2 = we(oe5), Ee = we(() => Pf(ye2) ? Ge() ?? Pf(m19) : void 0);
    let v19 = ue(void 0);
    Fn(() => {
      if (!Pf(a25) || ie() === 1 / 0)
        return;
      const { viewPosition: e22 } = Pf(a25);
      if (!e22)
        return;
      const r24 = Hf(() => Pf(j16) ?? Pf(g12));
      if (!r24)
        return;
      const s23 = F9(r24, ie());
      C12(s23, e22) ? Pf(v19) && X(v19, void 0) : Pf(v19) || X(v19, { remove: true });
    });
    let V5, G10, q12, T18 = ue(i13);
    Fn(() => {
      if (!Pf(g12)) {
        X(T18, i13);
        return;
      }
      if (!Pf(a25)) {
        V5 = { ...Pf(g12) }, X(T18, i13), q12 = i13;
        return;
      }
      const e22 = V5 ? o22(V5.x - Pf(g12).x, V5.y - Pf(g12).y) : i13;
      if (G10 && l18(e22, G10)) {
        q12 = i13;
        return;
      }
      G10 && (q12 = d15(e22, G10)), G10 = { ...e22 }, me2(() => {
        X(T18, e22);
      });
    });
    let ve2 = -1, u23 = ue(void 0);
    Fn(() => {
      if (!Pf(a25)) {
        X(u23, void 0);
        return;
      }
      const {
        id: e22,
        element: r24,
        offset: s23,
        translation: A20,
        vector: E12 = o22(),
        viewPosition: M14 = o22(),
        direction: C17
      } = Pf(a25), K8 = Hf(() => Pf(j16) ?? Pf(g12));
      if (!K8)
        return;
      if (!r24 && Pf(ye2) && ae2() < 1 / 0) {
        const p25 = F9(K8, ae2());
        if (!C12(p25, M14)) {
          X(u23, void 0);
          return;
        }
      }
      if (r24 && C17) {
        let p25;
        const Y10 = r24.closest("ul").children, U12 = Array.from(Y10).indexOf(r24);
        if (C17 !== "none") {
          let I18 = U12;
          C17 === "up" ? I18-- : C17 === "down" && I18++, I18 = o21(I18, 0, Y10.length - 1), Hf(() => {
            o32.setEntries(A([...Pf(y16)], U12, I18));
          }), p25 = I18, Hf(() => {
            X(R12, {
              key: "ariaDragStateSort",
              name: Pf(y16)[I18].name,
              position: I18 + 1,
              total: Y10.length
            });
          }), Mf().then(() => {
            r24.isConnected && r24.focus({ preventScroll: true });
          });
        } else
          p25 = U12, Hf(() => {
            X(R12, {
              key: "ariaDragStateGrab",
              name: Pf(y16)[U12].name,
              position: U12 + 1
            });
          });
        X(u23, { id: e22, index: p25, element: r24 });
        return;
      }
      const D16 = !C12(F9(Hf(() => Pf(j16) ?? Pf(g12)), Fe2()), M14), xe2 = Pf(T18).x !== 0 || Pf(T18).y !== 0, w17 = {
        searchBounds: Pf(je2),
        cacheClientRectangles: xe2 ? 0 : 250
      }, B14 = s14(q12, E12), x16 = D16 ? ve2 : r24 ? T13(r24, M14, B14, w17) : b13(Pf(m19), M14, B14, w17);
      if (r24 && x16 > -1) {
        const p25 = r24.closest("ul"), L12 = Array.from(p25.children).indexOf(r24);
        L12 !== x16 && Hf(() => {
          o32.setEntries(A([...Pf(y16)], L12, x16));
        });
      }
      ve2 = x16, X(u23, {
        id: e22,
        index: x16,
        element: r24,
        offset: s23,
        translation: A20,
        parentTranslation: Pf(T18),
        outside: D16
      });
    });
    const at2 = we(() => Pf(u23) ? Pf(u23).id : void 0), H10 = we(() => Pf(u23) ? Pf(u23).index : void 0), be4 = we(() => Pf(u23) ? Pf(u23).element : void 0), st3 = we(() => !!(Pf(u23) && !Pf(be4) && Pf(H10) !== void 0));
    Fn(() => {
      if (!Pf(be4)) {
        const r24 = it("lift");
        r24 && F14(r24, "release");
        return;
      }
      if (!m(Pf(H10)))
        return;
      const e22 = Pf(y16)[Pf(H10)];
      if (Pf(v19)?.remove) {
        F14(e22, "dissolve", { retain: true });
        return;
      }
      F14(e22, "lift", { retain: true });
    });
    function dt2(e22) {
      B8(Pf(m19), "entrydragstart"), X(a25, e22);
    }
    function ut2(e22) {
    }
    function he(e22) {
      B8(Pf(m19), "entrydrag"), X(a25, e22);
    }
    function ct2(e22) {
      X(a25, e22);
    }
    function lt(e22) {
      X(a25, void 0);
    }
    function ft() {
      B8(Pf(m19), "entrydragend"), X(a25, void 0);
    }
    function mt2(e22) {
      return !!Pf(u23);
    }
    function Se(e22) {
      if (B8(Pf(m19), "entrydragend"), !Pf(u23))
        return;
      const { index: r24 } = Pf(u23);
      if (X(a25, void 0), h3(e22, "dataTransfer")) {
        const s23 = e22.dataTransfer;
        if (!s23.types.includes("Files"))
          return;
        o32.insertEntries({ id: g2(), src: s23, origin: "drop" }, r24);
        return;
      }
      if (Pf(v19)?.remove) {
        const s23 = Pf(y16)[r24].id;
        X(v19, { ...Pf(v19), id: s23 }), o32.removeEntries(s23);
        return;
      }
    }
    const gt = we(() => {
      let e22 = Pf(y16);
      if (Pf(st3) && (e22 = h(
        // array to insert the placeholder into
        [...Pf(y16)],
        Pf(
          // where to add placeholder
          H10
        ),
        // item placeholder when dropping a new file
        { id: Pf(at2) }
      )), !Pf(h22).length)
        return e22;
      let r24 = [...e22];
      return Pf(h22).forEach(({ entry: s23, index: A20 }) => {
        r24 = h(r24, A20, s23);
      }), r24;
    });
    x9({
      get current() {
        return Pf(u23);
      }
    }), x10({
      get current() {
        return Pf(v19);
      }
    }), Fn(() => {
      if (!Pf(Ee))
        return;
      const e22 = P6({ onmeasure: ot2 })(Pf(Ee));
      return () => {
        e22();
      };
    }), Fn(() => {
      J4(Pf(m19), "data-disabled", W7());
    });
    const pt3 = {
      insertEntries: (e22, r24) => o32.insertEntries(e22, r24),
      removeEntries: (...e22) => o32.removeEntries(...e22),
      updateEntry: (e22, ...r24) => o32.updateEntry(e22, ...r24),
      updateEntryState: (e22, r24) => {
        o32.updateEntry(e22, { state: r24 });
      }
    };
    function yt3(e22) {
      X(g12, l19(e22), true), X(ue4, c19(Pf(g12)), true), X(J8, n15(Pf(g12)), true);
    }
    i14({
      parent: null,
      get isReady() {
        return true;
      },
      get currentRect() {
        return Pf(g12);
      },
      get currentRectCenter() {
        return Pf(ue4);
      },
      get targetSize() {
        return Pf(J8);
      },
      get currentSize() {
        return Pf(J8);
      },
      get currentScale() {
        return 1;
      },
      childSpringCount: 0,
      childSpringReadyCount: 0
    });
    function Et(e22) {
      Pf(a25) && e22.preventDefault();
    }
    function Q8() {
      return Pf(a25) ? (X(a25, void 0), X(R12, {
        key: "ariaDragStateDrop",
        name: Pf(R12).name,
        position: Pf(R12).position
      }), true) : false;
    }
    function vt(e22) {
      if (e22.target.dataset.draggable === "" && t12(e22) && e22.preventDefault(), Pf(a25) && i16(e22)) {
        X(a25, {
          ...Pf(a25),
          direction: c20(e22)
        }), e22.preventDefault();
        return;
      }
    }
    function bt4(e22) {
      if (o24(e22)) {
        Q8();
        return;
      }
      if (t12(e22)) {
        const r24 = e22.target;
        if (!(r24?.dataset.draggable === "") || (e22.preventDefault(), Q8()))
          return;
        X(a25, { id: g2(), element: r24, direction: "none" });
        return;
      }
      if (n18(e22) && Q8()) {
        e22.preventDefault();
        return;
      }
    }
    let R12 = ue(void 0);
    const ht4 = we(() => {
      if (!Pf(R12))
        return "";
      const { key: e22, ...r24 } = Pf(R12);
      return l15(N13()[e22], r24, N13());
    });
    l11(() => {
      de2.destroy();
    });
    var St = {
      setSetEntriesCallback: Ve,
      setInsertEntriesCallback: qe2,
      setRemoveEntriesCallback: He,
      setUpdateEntryCallback: We3,
      setGetEntryExtensionStateCallback: Xe,
      setSetEntryExtensionStateCallback: Je2,
      setPushTaskCallback: Qe,
      setAbortTaskCallback: Ye,
      onSetEntries: fe4,
      onInsertEntry: Ze,
      onRemoveEntry: $e
    }, S18 = lr();
    j5("contextmenu", l8, Et);
    var De = T4(S18);
    {
      let e22 = we(() => ({ locale: N13(), assets: X4() })), r24 = we(() => ({ entries: Pf(gt) })), s23 = we(() => ({
        ...pt3,
        byteUnits: Ue2(),
        reduceMotion: Pf(z12),
        springOptions: i21.springOptions
      }));
      fe2(De, {
        get reduceMotion() {
          return Pf(z12);
        },
        get springOptions() {
          return i21.springOptions;
        },
        get resources() {
          return Pf(e22);
        },
        get propResourceMap() {
          return re3();
        },
        get nodes() {
          return _e2();
        },
        get data() {
          return Pf(r24);
        },
        get context() {
          return Pf(s23);
        },
        get beforeRenderNode() {
          return Le();
        }
      });
    }
    var Dt = y6(De, 2), xt2 = S4(Dt, true);
    return Y4(S18, (e22) => X(m19, e22), () => Pf(m19)), d11(S18, () => P6({ onmeasure: yt3 })), d11(S18, () => Z5({
      disabled: !ne() || W7(),
      itemSelector: "[data-draggable]",
      grabTimeout: Ne2(),
      onitemgrab: dt2,
      onitemgrabcancel: ut2,
      onitemdrag: he,
      onitemdrop: Se
    })), d11(S18, () => U8({
      disabled: !oe5() || W7(),
      willAcceptDrop: mt2,
      onitemdrag: he,
      onitemdragin: ct2,
      onitemdragout: lt,
      onitemdropcancel: ft,
      onitemdrop: Se
    })), gn(() => K3(xt2, Pf(ht4))), w10("innerWidth", (e22) => X(ce3, e22, true)), w10("innerHeight", (e22) => X(le, e22, true)), z2("keydown", S18, vt), z2("keyup", S18, bt4), $4(Pe, S18), O4(St);
  }
  A9(["keydown", "keyup"]);

  // node_modules/filepond/esm/elements/styles/defaults.css.js
  var e18 = ":host{--font-size-xl: 1em;--font-size-l: .875em;--font-size-m: .75em;--font-size-s: .625em;--font-size-xs: .5em;--status-info: #a7d6fb;--status-success: #97e1a8;--status-warning: #f9db82;--status-error: #f7938c;--status-system: #d3d3d3;--_100ms: calc(.1s * var(--animate));--_150ms: calc(.15s * var(--animate));--_200ms: calc(.2s * var(--animate));--_250ms: calc(.25s * var(--animate));--_500ms: calc(.5s * var(--animate))}*{margin:0;padding:0;border:0;user-select:none;-webkit-user-select:none}li{display:block}label,button,select,textarea,input{-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font:inherit;box-sizing:content-box}element-stack{display:flex;flex-direction:row}element-stack[layout=split]{justify-content:space-between}element-stack[layout=col]{flex-direction:column}element-stack[layout=pile]{display:grid;grid-template:1fr / 1fr}element-stack[layout=pile]>*{grid-area:1 / 1}.implicit{clip:rect(0 0 0 0);clip-path:inset(50%);height:1px;overflow:hidden;position:absolute;white-space:nowrap;width:1px}.cover{position:absolute;inset:0;background:transparent;color:transparent}";

  // node_modules/filepond/esm/elements/FilePondEntryList/index.css.js
  var r14 = ".root{isolation:isolate;text-align:start;font-weight:500}.root[data-disabled] *{pointer-events:none!important}:host{--entry-min-height: 2.5em;--entry-padding: calc(var(--default-padding) * .5);--entry-shadow: none;--entry-color: currentColor;--entry-background-color: inherit;--entry-overlay-color: none;--entry-border-radius: calc(var(--default-border-radius, 0) * .5);--entry-border: var(--default-border, none);--entry-accent-color: var(--default-accent-color);--media-background-color: black}:host([dragging]){z-index:2147483647}";

  // node_modules/filepond/esm/elements/FilePondEntryList/index.js
  var o25 = [
    "disabled",
    "assets",
    "template",
    "propResourceMap",
    "drag",
    "dragGrabTimeout",
    "dragDetachMargin",
    "dragSafetyMargin",
    "drop",
    "dropRoot",
    "dropPadding",
    "entryAnimationProps",
    "entryAnimationOriginMap",
    "entryAnimationStaggerInterval",
    "byteUnits",
    "beforeRenderNode"
  ];
  var p17 = [
    // update routes from model
    "onSetEntries",
    "onInsertEntry",
    "onRemoveEntry",
    // registered callbacks
    "setSetEntriesCallback",
    "setInsertEntriesCallback",
    "setRemoveEntriesCallback",
    "setUpdateEntryCallback",
    "setGetEntryExtensionStateCallback",
    "setSetEntryExtensionStateCallback",
    "setPushTaskCallback",
    "setAbortTaskCallback"
  ];
  var l22 = ["entrydrag", "entrydragstart", "entrydragend", "placeholderchange"];
  var E10 = class extends A16 {
    constructor() {
      super(Jr, {
        properties: o25,
        methods: p17,
        events: l22,
        styles: [e18]
      }), d14(this._root, "entry-list", r14);
    }
    connectedCallback() {
      super.connectedCallback(), this.addListener("entrieschange", (t24) => {
        J4(this, "empty", t24.detail === 0);
      });
    }
  };
  function O10() {
    return {
      clipboard: "drop",
      drop: "rise",
      input: "slide",
      remote: "rise"
    };
  }
  function u17() {
    return {
      stiffness: 0.1,
      damping: 0.495,
      precision: 1e-3
    };
  }
  function b14() {
    return {
      // spring state when dragging outside list
      dissolve: {
        scale: 1,
        opacity: 0.5
      },
      // spring state while dragging
      lift: {
        translationSpringOptions: { stiffness: 0.1, damping: 0.4 },
        scaleSpringOptions: { stiffness: 0.1, damping: 0.35 },
        scale: 1.025,
        opacity: 1
      },
      release: {
        scale: 1,
        opacity: 1
      },
      // spring target when removed
      fall: {
        scaleSpringOptions: { stiffness: 0.1, damping: 0.9 },
        scale: 0.95,
        opacitySpringOptions: { stiffness: 0.25, damping: 0.95 },
        opacity: 0
      },
      // fade in from smaller size
      rise: {
        translationFrom: { x: 0, y: -5 },
        scaleSpringOptions: { stiffness: 0.1, damping: 0.31 },
        scaleFrom: 0.95,
        scale: 1,
        opacitySpringOptions: { stiffness: 0.1, damping: 0.6 },
        opacityFrom: 0,
        opacity: 1
      },
      // fade in from bigger size
      drop: {
        scaleSpringOptions: { stiffness: 0.1, damping: 0.31 },
        scaleFrom: 1.05,
        scale: 1,
        opacitySpringOptions: { stiffness: 0.1, damping: 0.6 },
        opacityFrom: 0,
        opacity: 1
      },
      // animating in from the top
      slide: {
        translationSpringOptions: { stiffness: 0.05, damping: 0.5 },
        translationFrom: {
          x: 0,
          y: -15
        },
        scaleSpringOptions: { stiffness: 0.1, damping: 0.31 },
        scaleFrom: 0.95,
        scale: 1,
        opacitySpringOptions: { stiffness: 0.1, damping: 0.6 },
        opacityFrom: 0,
        opacity: 1
      }
    };
  }

  // node_modules/filepond/esm/elements/FilePondFrame/index-svelte.js
  var D11 = A10('<div class="root"><!></div>');
  function et(l29, r24) {
    C4(r24, true);
    const o32 = { updateRect: (t24) => {
    }, computeRect: (t24) => {
    } };
    function h22(t24) {
      o32.updateRect = t24;
    }
    function v19(t24) {
      o32.computeRect = t24;
    }
    let a25 = ue(void 0);
    const s23 = R6(), R12 = we(() => y10(s23.current, r24.reducedMotionPreference));
    let u23 = ue(false);
    const e22 = new c13(void 0, { precision: 1 });
    Fn(() => {
      r24.springOptions && Object.assign(e22, r24.springOptions);
    }), Fn(() => {
      e22.set(Pf(a25), { instant: Pf(R12) || Pf(u23) });
    });
    function p25(t24) {
      const i21 = l19(t24);
      requestAnimationFrame(() => {
        X(u23, w8(i21), true);
      }), o32.computeRect(i21), X(a25, i21);
    }
    Fn(() => {
      o32.updateRect(e22.current);
    }), l11(() => {
      s23.destroy();
    });
    var g12 = { setUpdateRectCallback: h22, setComputeRectCallback: v19 }, n22 = D11(), b20 = T4(n22);
    {
      var M14 = (t24) => {
        Y5(t24, {
          get width() {
            return e22.current.width;
          },
          get height() {
            return e22.current.height;
          }
        });
      };
      p10(b20, (t24) => {
        e22.current && t24(M14);
      });
    }
    return d11(n22, () => P6({ onmeasure: p25, onmeasuresync: p25 })), $4(l29, n22), O4(g12);
  }

  // node_modules/filepond/esm/elements/FilePondFrame/index.css.js
  var t13 = ":host{contain:layout}:host,.root{position:absolute;inset:0}";

  // node_modules/filepond/esm/elements/FilePondFrame/index.js
  var C14 = class extends A16 {
    constructor() {
      super(et, {
        styles: [t13, r10]
      });
    }
    connectedCallback() {
      super.connectedCallback();
      let e22, n22;
      this._app.setComputeRectCallback((t24) => {
        t24 && this.dispatchEvent(new CustomEvent("rectcompute", { detail: t24 }));
      }), this._app.setUpdateRectCallback((t24) => {
        if (!t24)
          return;
        const l29 = t24 ? a17(t24.width, 1) : null, o32 = t24 ? a17(t24.height, 1) : null;
        l29 === n22 && o32 === e22 || (n22 = l29, e22 = o32, this.dispatchEvent(new CustomEvent("rectchange", { detail: t24 })));
      });
    }
  };

  // node_modules/filepond/esm/elements/FilePondDropIndicator/index-svelte.js
  var ut = A10("<div><!></div>");
  var pt = A10('<div class="root"><!></div>');
  function At(j16, o32) {
    C4(o32, true);
    let v19 = ue(void 0);
    function z12(r24) {
      if (!r24) {
        X(m19, void 0);
        return;
      }
      const p25 = f12(r24), h22 = F9(Pf(d24), Math.min(r24.width, r24.height));
      C12(h22, p25) && X(m19, { ...r24 });
    }
    const _13 = { width: 64, height: 64 }, D16 = 4, b20 = R6(), c25 = we(() => y10(b20.current, o32.reducedMotionPreference));
    let d24 = ue(void 0), y16 = ue(void 0), m19 = ue(void 0);
    const f17 = we(() => !!(Pf(d24) && Pf(m19) && Pf(y16))), T18 = we(() => Pf(f17) ? d15(Pf(y16), Pf(d24)) : void 0), S18 = we(() => Pf(f17) ? d15(c19(Pf(m19)), Pf(d24)) : void 0), P15 = we(() => {
      if (Pf(f17))
        return Pf(c25) ? Pf(S18) : I11(Pf(S18), Pf(T18), D16);
    }), n22 = new c13(void 0);
    Fn(() => {
      o32.springOptions && Object.assign(n22, o32.springOptions);
    });
    let R12 = false;
    Fn(() => {
      if (!Pf(P15)) {
        R12 = true;
        return;
      }
      n22.set(Pf(P15), { instant: Pf(c25) || R12 }), R12 = false;
    });
    const i21 = new c13(1);
    Fn(() => {
      o32.springOptions && Object.assign(i21, o32.springOptions);
    }), Fn(() => {
      if (!Pf(f17)) {
        i21.set(0, { instant: Pf(c25) });
        return;
      }
      i21.set(1);
    });
    const a25 = new c13(_13);
    Fn(() => {
      o32.springOptions && Object.assign(a25, o32.springOptions);
    }), Fn(() => {
      if (i21.current <= 0) {
        a25.set(_13, { instant: Pf(c25) });
        return;
      }
      Pf(f17) && a25.set(n15(Pf(m19)), { instant: Pf(c25) });
    });
    const k10 = we(() => !!n22.current && i21.current > 0), A20 = we(() => !!n22.current && i21.current > 0.5);
    Fn(() => {
      Pf(A20) ? B8(Pf(v19), "indicatorenter") : B8(Pf(v19), "indicatorleave");
    });
    function x16(r24) {
      X(d24, l19(r24));
    }
    function B14({ viewPosition: r24 }) {
      X(y16, { x: r24.x, y: r24.y });
    }
    const H10 = we(() => n22.current ? n22.current.x - a25.current.width * 0.5 : 0), N13 = we(() => n22.current ? n22.current.y - a25.current.height * 0.5 : 0), V5 = we(() => `translate(${Pf(H10)}px,${Pf(N13)}px)`);
    l11(() => {
      b20.destroy();
    });
    var X4 = { setIndicatorRect: z12 }, u23 = pt(), Y10 = T4(u23);
    {
      var q12 = (r24) => {
        var p25 = ut();
        let h22;
        var G10 = T4(p25);
        Y5(G10, rr(() => a25.current)), gn(() => h22 = e8(p25, "", h22, {
          transform: Pf(V5),
          opacity: i21.current
        })), $4(r24, p25);
      };
      p10(Y10, (r24) => {
        Pf(k10) && r24(q12);
      });
    }
    return Y4(u23, (r24) => X(v19, r24), () => Pf(v19)), d11(u23, () => P6({ onmeasure: x16, onmeasuresync: x16 })), d11(u23, () => U8({ onitemdrag: B14 })), $4(j16, u23), O4(X4);
  }

  // node_modules/filepond/esm/elements/FilePondDropIndicator/index.css.js
  var o26 = ":host{pointer-events:none;contain:layout}:host,.root{position:absolute;inset:0}.root{border-radius:calc(var(--border-radius) - 1px);overflow:hidden}.root>div{position:absolute;top:0;left:0;transform-origin:center center}";

  // node_modules/filepond/esm/elements/FilePondDropIndicator/index.js
  var m14 = class extends A16 {
    constructor() {
      super(At, { styles: [o26, r10] });
    }
    connectedCallback() {
      super.connectedCallback(), this.addListener("indicatorenter", () => {
        J4(this, "indicating", true);
      }), this.addListener("indicatorleave", () => {
        J4(this, "indicating", false);
      });
    }
    /** Updates the current location of the drop indicator */
    set indicatorRect(e22) {
      this._app && this._app.setIndicatorRect(e22);
    }
  };

  // node_modules/filepond/esm/elements/FilePondSourceList/index.css.js
  var t14 = ':host{isolation:isolate}ul{--btn-font-size: var(--font-size-m);display:flex;flex-wrap:wrap;justify-content:center;list-style:none;gap:var(--default-padding)}ul .button{-webkit-tap-highlight-color:transparent;box-sizing:content-box;gap:.375em;padding:.3125em .75em;font:inherit;font-weight:500}ul svg{stroke-width:2}dialog{position:fixed;inset:0;padding:var(--dialog-padding, 1rem);color:var(--dialog-color, CanvasText);background:transparent;margin:1em auto;overflow:visible}@media(min-width:30em){dialog{margin:auto}}dialog[open]{display:block}dialog element-pane-wrapper{position:absolute}dialog element-pane{--border-radius: var(--dialog-border-radius);--background-color: var(--dialog-background-color, Canvas);--box-shadow: var(--dialog-shadow)}dialog [part=dialog-form]{position:relative;display:flex;flex-direction:column;z-index:1;width:fit-content;height:fit-content;max-width:min(40em,80vw);max-height:min(30em,80vh)}dialog [part=dialog-header]{display:flex;align-items:baseline;justify-content:space-between;margin-top:-.25em;margin-bottom:.5em}dialog [part=dialog-title]{font-size:var(--font-size-l);font-weight:500}dialog [part=dialog-button-close]{margin-left:1em;margin-right:-.3125em;--btn-size: 1.5em;--btn-icon-stroke: 2;--btn-icon-size: 1em;--btn-background-color: transparent}dialog .button:focus-visible{outline:var(--outline)}dialog [part=dialog-content]{clip-path:inset(var(--dialog-content-clip-path) round calc(var(--dialog-border-radius, 0) * .25));display:flex;flex-direction:column;min-height:1lh;max-width:100%}dialog [part=dialog-content]>*{min-height:0}dialog [part=dialog-footer]{display:flex;align-items:center;justify-content:space-between;margin-top:1em;--btn-font-size: var(--font-size-l)}dialog [part=dialog-footer] .button{line-height:2;padding:0 1em}dialog [part=dialog-button-import]{--btn-color: var(--default-accent-color-text);--btn-background-color: var(--default-accent-color);font-weight:600}dialog [part=dialog-button-import]:not([data-counter="0"]):after{position:static;display:inline-block;font-style:normal;background:#ffffff40;color:currentColor;box-sizing:border-box;min-width:1.5em;width:auto;height:1.5em;padding:0 .25em;margin-left:.875em;margin-right:-.875em;line-height:1.5;font-size:.75em;border-radius:.25em;content:attr(data-counter)}dialog::backdrop{-webkit-backdrop-filter:contrast(.8);backdrop-filter:contrast(.8)}dialog,dialog::backdrop{transition:display var(--dialog-timing) allow-discrete,overlay var(--dialog-timing) allow-discrete,opacity var(--dialog-timing) ease-out;opacity:0}dialog[open],dialog[open]::backdrop{opacity:1}@starting-style{dialog[open],dialog[open]::backdrop{opacity:0}}dialog [part=dialog-content]{transition:opacity var(--dialog-timing) calc(var(--dialog-timing) * .25) ease-out;opacity:0}dialog [part=dialog-header],dialog [part=dialog-footer]{--dist: 15%;--transform: calc((1 - var(--dialog-transition)) * var(--dist));transition:opacity var(--dialog-timing) ease-out;opacity:0}dialog [part=dialog-header]{transform:translateY(var(--transform))}dialog [part=dialog-footer]{transform:translateY(calc(var(--transform) * -1))}dialog[data-visible] [part=dialog-header],dialog[data-visible] [part=dialog-footer],dialog[data-visible] [part=dialog-content]{opacity:1}div[part=dialog-header]{display:flex}div[part=dialog-header] [part=dialog-button-close]{align-self:flex-end}div[part=dialog-footer] [part=dialog-button-cancel]{align-self:flex-start}div[part=dialog-footer] [part=dialog-button-import]{align-self:flex-end}:where([part=dialog-content]) select,:where([part=dialog-content]) textarea,:where([part=dialog-content]) input{max-width:100%;padding:.125em 0;text-indent:.25em;color:var(--input-color, CanvasText);background-color:var(--input-background-color, Canvas);font-size:var(--font-size-l);border:var(--input-border, 1px solid CanvasText);border-radius:var(--input-border-radius)}:is(:where([part=dialog-content]) select,:where([part=dialog-content]) textarea,:where([part=dialog-content]) input):focus-visible{outline:var(--outline)}@media(max-width:30em){:where([part=dialog-content]) select,:where([part=dialog-content]) textarea,:where([part=dialog-content]) input{font-size:16px}}:where([part=dialog-content]) input[type=url]{min-width:16em}@media(min-width:30em){:where([part=dialog-content]) input[type=url]{min-width:20em}}';

  // node_modules/filepond/esm/elements/FilePondSourceList/index.js
  var p18 = [
    "disabled",
    "assets",
    "template",
    "propResourceMap",
    "beforeRenderNode",
    "sources",
    "propResourceMap"
  ];
  var P10 = class extends A16 {
    constructor() {
      super(qe, {
        styles: [e18],
        properties: p18
      }), d14(this._root, "source-list", t14);
    }
    connectedCallback() {
      super.connectedCallback(), this.addListener("sourceschange", (e22) => {
        J4(this, "empty", e22.detail === 0);
      });
    }
  };

  // node_modules/filepond/esm/assets/index.js
  var l23 = {
    // generic remove
    remove: '<path d="M7 7 L17 17 M17 7 L7 17"/>',
    // generic close
    close: '<path d="M7 7 L17 17 M17 7 L7 17"/>',
    // checkmark for
    check: '<path d="M20 6 9 17 4 12"/>',
    // status
    error: '<path stroke="none" fill="currentColor" d="M14.897 1a4 4 0 0 1 2.664 1.016l.165 .156l4.1 4.1a4 4 0 0 1 1.168 2.605l.006 .227v5.794a4 4 0 0 1 -1.016 2.664l-.156 .165l-4.1 4.1a4 4 0 0 1 -2.603 1.168l-.227 .006h-5.795a3.999 3.999 0 0 1 -2.664 -1.017l-.165 -.156l-4.1 -4.1a4 4 0 0 1 -1.168 -2.604l-.006 -.227v-5.794a4 4 0 0 1 1.016 -2.664l.156 -.165l4.1 -4.1a4 4 0 0 1 2.605 -1.168l.227 -.006h5.793zm-2.887 14l-.127 .007a1 1 0 0 0 0 1.986l.117 .007l.127 -.007a1 1 0 0 0 0 -1.986l-.117 -.007zm-.01 -8a1 1 0 0 0 -.993 .883l-.007 .117v4l.007 .117a1 1 0 0 0 1.986 0l.007 -.117v-4l-.007 -.117a1 1 0 0 0 -.993 -.883z" />',
    warning: '<path stroke="none" fill="currentColor" d="M12 1.67c.955 0 1.845 .467 2.39 1.247l.105 .16l8.114 13.548a2.914 2.914 0 0 1 -2.307 4.363l-.195 .008h-16.225a2.914 2.914 0 0 1 -2.582 -4.2l.099 -.185l8.11 -13.538a2.914 2.914 0 0 1 2.491 -1.403zm.01 13.33l-.127 .007a1 1 0 0 0 0 1.986l.117 .007l.127 -.007a1 1 0 0 0 0 -1.986l-.117 -.007zm-.01 -7a1 1 0 0 0 -.993 .883l-.007 .117v4l.007 .117a1 1 0 0 0 1.986 0l.007 -.117v-4l-.007 -.117a1 1 0 0 0 -.993 -.883z" />',
    info: '<path stroke="none" fill="currentColor" d="M12 2l.642 .005l.616 .017l.299 .013l.579 .034l.553 .046c4.687 .455 6.65 2.333 7.166 6.906l.03 .29l.046 .553l.041 .727l.006 .15l.017 .617l.005 .642l-.005 .642l-.017 .616l-.013 .299l-.034 .579l-.046 .553c-.455 4.687 -2.333 6.65 -6.906 7.166l-.29 .03l-.553 .046l-.727 .041l-.15 .006l-.617 .017l-.642 .005l-.642 -.005l-.616 -.017l-.299 -.013l-.579 -.034l-.553 -.046c-4.687 -.455 -6.65 -2.333 -7.166 -6.906l-.03 -.29l-.046 -.553l-.041 -.727l-.006 -.15l-.017 -.617l-.004 -.318v-.648l.004 -.318l.017 -.616l.013 -.299l.034 -.579l.046 -.553c.455 -4.687 2.333 -6.65 6.906 -7.166l.29 -.03l.553 -.046l.727 -.041l.15 -.006l.617 -.017c.21 -.003 .424 -.005 .642 -.005zm0 9h-1l-.117 .007a1 1 0 0 0 0 1.986l.117 .007v3l.007 .117a1 1 0 0 0 .876 .876l.117 .007h1l.117 -.007a1 1 0 0 0 .876 -.876l.007 -.117l-.007 -.117a1 1 0 0 0 -.764 -.857l-.112 -.02l-.117 -.006v-3l-.007 -.117a1 1 0 0 0 -.876 -.876l-.117 -.007zm.01 -3l-.127 .007a1 1 0 0 0 0 1.986l.117 .007l.127 -.007a1 1 0 0 0 0 -1.986l-.117 -.007z" />',
    system: '<path stroke="none" fill="currentColor" d="M17 3.34a10 10 0 1 1 -15 8.66l.005 -.324a10 10 0 0 1 14.995 -8.336m-6.293 5.953a1 1 0 0 0 -1.414 0l-2 2a1 1 0 0 0 0 1.414l2 2a1 1 0 0 0 1.414 0l.083 -.094a1 1 0 0 0 -.083 -1.32l-1.292 -1.293l1.292 -1.293a1 1 0 0 0 0 -1.414m4 0a1 1 0 0 0 -1.414 0l-.083 .094a1 1 0 0 0 .083 1.32l1.292 1.293l-1.292 1.293a1 1 0 0 0 1.414 1.414l2 -2a1 1 0 0 0 0 -1.414z" />',
    success: '<path stroke="none" fill="currentColor" d="M17 3.34a10 10 0 1 1 -14.995 8.984l-.005 -.324l.005 -.324a10 10 0 0 1 14.995 -8.336zm-1.293 5.953a1 1 0 0 0 -1.32 -.083l-.094 .083l-3.293 3.292l-1.293 -1.292l-.094 -.083a1 1 0 0 0 -1.403 1.403l.083 .094l2 2l.094 .083a1 1 0 0 0 1.226 0l.094 -.083l4 -4l.083 -.094a1 1 0 0 0 -.083 -1.32z" />'
  };
  var a19 = {
    // folder icon for browse button
    device: '<g fill="currentColor" stroke="none"><path d="M2 6c0 -.796 .316 -1.558 .879 -2.121c.563 -.563 1.325 -.879 2.121 -.879h4l.099 .005c.229 .023 .444 .124 .608 .288l2.707 2.707h6.586c.796 0 1.558 .316 2.121 .879c.319 .319 .559 .703 .707 1.121l-14.523 0c-.407 0 -.805 .125 -1.14 .356c-.292 .203 -.525 .48 -.674 .801l-.058 .141l-1.379 3.676c-.194 .517 .068 1.093 .585 1.287c.517 .194 1.094 -.068 1.288 -.585l1.134 -3.027c.146 -.39 .519 -.649 .937 -.649h13.002l.217 .012c.216 .024 .426 .082 .624 .173c.054 .025 .107 .053 .159 .083c.199 .115 .377 .263 .525 .439c.188 .222 .325 .482 .403 .762c.077 .28 .092 .573 .045 .859c-.001 .008 -.003 .016 -.005 .024l-.995 5.21c-.131 .686 -.497 1.304 -1.036 1.749c-.47 .389 -1.046 .624 -1.65 .677l-.261 .012h-14.026c-.796 0 -1.558 -.316 -2.121 -.879c-.563 -.563 -.879 -1.325 -.879 -2.121v-11z" /></g>',
    camera: '<g fill="currentColor" stroke="none"><path d="M15 3a2 2 0 0 1 1.995 1.85l.005 .15a1 1 0 0 0 .883 .993l.117 .007h1a3 3 0 0 1 2.995 2.824l.005 .176v9a3 3 0 0 1 -2.824 2.995l-.176 .005h-14a3 3 0 0 1 -2.995 -2.824l-.005 -.176v-9a3 3 0 0 1 2.824 -2.995l.176 -.005h1a1 1 0 0 0 1 -1a2 2 0 0 1 1.85 -1.995l.15 -.005h6zm-3 7a3 3 0 0 0 -2.985 2.698l-.011 .152l-.004 .15l.004 .15a3 3 0 1 0 2.996 -3.15z" /></g>',
    cameraOff: '<path fill="currentColor" d="M8.297 4.289A1 1 0 0 1 9 4h6a1 1 0 0 1 1 1 2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v8M6.834 6.819l5.754 5.768-2.166-2.139a3 3 0 1 0 4.139 4.117l5.252 5.263c-.249.11-.524.172-.813.172H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1c.298 0 .58-.065.834-.181"/><path stroke="currentColor" d="m3 3 18 18"/></g>',
    link: '<path d="M9 15l6 -6" /><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" /><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" />'
  };
  var e19 = {
    store: '<path d="M7 19 L17 19 M12 14 L12 5 M7 10 L12 5 L17 10"/>',
    revert: '<path d="M5.057 18.484A9.5 9.5 0 1 0 4.593 6.05"/><path d="M4.5 2 4 6.5l4.5.5"/>'
  };
  var t15 = {
    mediaEdit: '<path d="m18 5 2-2 1 1-2 2zM15.5 7.5l1 1L6 19l-2.5 1.5L5 18z"/>',
    mediaReset: '<path d="M5.057 18.484A9.5 9.5 0 1 0 4.593 6.05"/><path d="M4.5 2 4 6.5l4.5.5"/>',
    mediaPause: '<g stroke="none" fill="currentColor"><path d="M9 4h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h2a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2z" /><path d="M17 4h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h2a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2z" /></g>',
    mediaPlay: '<path stroke="none" fill="currentColor" d="M6 4v16a1 1 0 0 0 1.524 .852l13 -8a1 1 0 0 0 0 -1.704l-13 -8a1 1 0 0 0 -1.524 .852z" />',
    mediaMute: '<g fill="currentColor"><path d="M8.5 9h-4v6h4l8.5 6.5v-19z"/><path d="M20 15c1.178 0 2-1.698 2-3s-.822-3-2-3c-.5 0-1 .667-1 1v4c0 .333.5 1 1 1" stroke="none"/></g>',
    mediaUnmute: '<path fill="currentColor" d="M17 4V2.5L8.5 9h-4v6H6zM12 18l5 3.5V13z"/><path d="M21 4.5 5.5 20"/>',
    mediaSilent: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
    mediaFullscreen: '<path d="M4 8v-2a2 2 0 0 1 2 -2h2 M4 16v2a2 2 0 0 0 2 2h2 M16 4h2a2 2 0 0 1 2 2v2 M16 20h2a2 2 0 0 0 2 -2v-2" />'
  };
  var r15 = {
    ...l23,
    ...e19,
    ...t15,
    ...a19
  };

  // node_modules/filepond/esm/elements/FilePondDefault/index.css.js
  var r16 = ':host{display:block;margin-top:.25em;margin-bottom:1.25em;padding:var(--default-padding, 0);--animate: 1;--outline: Highlight auto 1px;--default-color: CanvasText;--default-background-color: color-mix(in srgb, CanvasText 10%, Canvas 100%);--default-padding: 1em;--default-border-radius: 1.25em;--default-backdrop-filter: blur(20px) saturate(1.25);--default-accent-color: #007aff;--default-accent-color-text: #fff;--default-border: 1px solid color-mix(in srgb, CanvasText 10%, transparent)}@supports (outline: -webkit-focus-ring-color auto 1px){:host{--outline: -webkit-focus-ring-color auto 1px}}:host slot{position:relative;isolation:isolate}:host slot[data-has-children]{display:flex;gap:var(--default-padding);margin:-.75em 0 1em;justify-content:center}:host>div{display:flex;flex-direction:column;gap:var(--default-padding)}:host :not([data-rect]) a[part=attribution-link]{visibility:hidden}:host a[part=attribution-link]{--font-size: .625;--text-opacity: .5;--line-opacity: .2;color:rgb(from var(--default-color) r g b / var(--text-opacity));font-size:calc(var(--font-size) * 1em);text-underline-offset:1px;text-decoration-color:rgb(from var(--default-color) r g b / var(--line-opacity));text-transform:lowercase;transition:color calc(.15s * var(--animate)) ease-in-out;-webkit-user-select:none;user-select:none}:host a[part=attribution-link]:hover{--text-opacity: .75;--line-opacity: .25}:host a[part=attribution-link]{--inset: calc(var(--default-padding) / var(--font-size));position:absolute;z-index:-1;top:0;left:0;line-height:2;transform:translate(calc(var(--width, 0) * 1px),calc(var(--height, 0) * 1px)) translate(calc(-100% - var(--inset)))}:host a[part=attribution-link]:dir(rtl){left:0;transform:translate(var(--inset),calc(var(--height, 0) * 1px))}:host([reduced-motion="on"]){--animate: 0}:host(:disabled){filter:grayscale(100%)}file-pond-frame{--border-radius: var(--default-border-radius);--border: var(--default-border)}file-pond-drop-indicator{--border-radius: var(--default-border-radius);--background-color: color-mix(in srgb, var(--default-color) 10%, transparent)}file-pond-source-description{color:var(--default-color);margin:0;pointer-events:none;font-size:.875em}file-pond-source-description:empty{display:none}file-pond-source-description button[data-browse]{font-size:1em;font-family:inherit;pointer-events:all;background:transparent;border:0;margin:0;padding:0;cursor:pointer;text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 25%,transparent)}file-pond-source-description button[data-browse]:disabled{cursor:default;text-decoration:none}file-pond-drop-indicator[indicating]~file-pond-entry-list[empty]{margin-top:0}file-pond-entry-list{--entry-color: var(--default-color);--entry-background-color: var(--default-background-color);--entry-shadow: 0 1px 3px rgb(0 0 0 / .05);--entry-button-outline: 0 0 0 1.5px currentColor;--entry-border: 1px solid rgb(from CanvasText r g b / .025)}file-pond-entry-list[empty]{margin-top:calc(-1 * var(--default-padding))}file-pond-entry-list::part(entry-list){display:flex;flex-direction:column;gap:calc(var(--default-padding) * .5)}file-pond-entry-list::part(entry-list-item-placeholder){min-height:1em}file-pond-entry-list::part(entry-list-item virtualized){background-color:var(--entry-background-color);border-radius:var(--entry-border-radius)}file-pond-entry-list::part(entry-list-item selected){--entry-overlay-color: rgb(from var(--entry-accent-color) r g b / .25);--entry-border: 2px solid var(--entry-accent-color)}file-pond-entry-list::part(entry-list-item){outline:none}file-pond-entry-list::part(entry-list-item):focus-visible{border-radius:var(--entry-border-radius);outline:var(--outline)}file-pond-entry-list::part(entry-list-item dragging){--entry-shadow: 0 3px 6px rgb(0 0 0 / .25)}file-pond-entry-list::part(data-transfer-item){--entry-border-top: 0;--entry-border-right: 0;--entry-border-bottom: 0;--entry-border-left: 0;--entry-shadow: none}file-pond-entry-list::part(entry){display:grid;grid:min-content minmax(0,1fr) min-content / min-content minmax(0,1fr) min-content}file-pond-entry-list::part(entry-load-state){grid-row:1;grid-column:1;padding:var(--entry-padding)}file-pond-entry-list::part(entry-info-main){--skeleton-color: var(--entry-color)}file-pond-entry-list::part(entry-info-sub){--skeleton-color: var(--entry-color)}file-pond-entry-list::part(entry-checkbox){grid-row:1;grid-column:1;padding:var(--entry-padding)}file-pond-entry-list::part(entry-checkbox checked){--input-background-color: var(--entry-accent-color)}file-pond-entry-list::part(entry-info){grid-row:1;grid-column:2;padding-top:var(--entry-padding);padding-bottom:var(--entry-padding)}file-pond-entry-list::part(entry-store-state){grid-row:1;grid-column:3;padding:var(--entry-padding)}file-pond-entry-list::part(entry-status){grid-row:2;grid-column:1 / 4}file-pond-entry-list::part(entry-media){grid-row:2;grid-column:1 / 4}file-pond-entry-list::part(media-controls){grid-row:2;grid-column:1 / 4;align-self:end;color:#fff;margin:.6125em;--panel-border-radius: calc(var(--entry-border-radius) - .3125em);--panel-background-color: rgb(0 0 0 / .35);--panel-backdrop-filter: var(--default-backdrop-filter);--btn-size: 1.25em;--btn-icon-stroke: 2.5;--btn-icon-size: .75em;--btn-border-radius: var(--panel-border-radius)}file-pond-entry-list::part(media-control){--panel-border-radius: var(--btn-border-radius)}file-pond-entry-list::part(entry-button){--btn-size: 1.5em;--btn-border-radius: calc(var(--entry-border-radius) - var(--entry-padding) * .625);--btn-background-color: color-mix(in srgb, var(--entry-color) 15%, transparent);--btn-icon-stroke: 2.5;box-shadow:0 0 0 0 transparent;transition:box-shadow var(--_150ms, 0) ease-in-out,background-color var(--_150ms, 0) ease-in-out}file-pond-entry-list::part(entry-button-pile){--btn-border-radius: calc(var(--entry-border-radius) - var(--entry-padding) * .625);--btn-background-color: color-mix(in srgb, var(--entry-color) 15%, transparent)}file-pond-entry-list::part(entry-button):not(:disabled):hover{background-color:color-mix(in srgb,var(--entry-color) 25%,transparent);box-shadow:var(--entry-button-outline)}file-pond-entry-list::part(entry-button):focus-visible{outline:var(--outline)}file-pond-entry-list::part(media-button){transition:box-shadow var(--_150ms, 0) ease-in-out,background-color var(--_150ms, 0) ease-in-out}file-pond-entry-list::part(media-button):not(:disabled):hover{background-color:color-mix(in srgb,currentColor 15%,transparent);box-shadow:var(--entry-button-outline)}file-pond-entry-list::part(media-button):focus-visible{outline:-webkit-focus-ring-color auto 1px;outline:Highlight auto 1px}:host(:disabled) file-pond-entry-list{--entry-overlay-color: rgb(from var(--entry-background-color) r g b / .5)}:host(:disabled) file-pond-source-description{pointer-events:none;color:light-dark(rgb(84,84,84),rgb(170,170,170))}:host(:disabled) file-pond-source-description [data-browse]{pointer-events:none}file-pond-source-list,file-pond-source-description{--width-px: calc(var(--width) * 1px);--center-px: calc((var(--width-px) - (2 * var(--default-padding))) * .5);transform:translate(calc(var(--center-px) - 50%))}file-pond-source-description{display:inline-block;align-self:flex-start;text-align:center;padding-top:var(--default-padding);padding-bottom:var(--default-padding);transition:opacity calc(.15s * var(--animate)) ease-in-out}file-pond-source-description button[data-browse]:focus-visible{border-radius:calc(var(--default-border-radius) * .25);outline:var(--outline);outline-offset:calc(.25 * var(--default-padding))}:host :not([data-rect]) file-pond-source-description{visibility:hidden}file-pond-source-list{display:block;margin:-.75em 0 .25em;--btn-color: var(--default-color);--btn-background-color: color-mix(in srgb, CanvasText 10%, Canvas 100%);--btn-border-radius: calc(var(--default-border-radius, 0) * .25);--btn-border-width: 0;--dialog-timing: var(--_250ms);--dialog-content-timing: var(--_250ms);--dialog-content-delay: var(--_100ms);--dialog-padding: var(--default-padding, 0);--dialog-color: var(--default-color);--dialog-background-color: Canvas;--dialog-border-radius: var(--default-border-radius);--dialog-shadow: 0 3px 6px rgb(0 0 0 / .25);--dialog-scrollbar-color: rgb(from var(--default-color) r g b / .15) transparent;--input-border: 1px solid rgb(from var(--default-color) r g b / .5);--input-border-radius: calc(var(--default-border-radius, 0) * .25);--input-color: var(--default-color);--input-background-color: Canvas}file-pond-source-list::part(source-button):focus-visible{border-radius:var(--entry-border-radius);outline:var(--outline)}file-pond-source-list{z-index:1}file-pond-source-list[empty]{display:none}:host([dragging]) file-pond-entry-list{z-index:2}';

  // node_modules/filepond/esm/elements/common/transition.js
  function s18(t24, o32) {
    const { duration: r24 = 500, easing: i21 = s13 } = o32 ?? {};
    return {
      duration: r24,
      easing: i21,
      tick: (n22) => t24.style.opacity = `${n22}`
    };
  }

  // node_modules/filepond/esm/vendor/svelte/src/easing/index.js
  function r17(n22) {
    return n22 /= 0.5, n22 < 1 ? 0.5 * n22 * n22 : (n22--, -0.5 * (n22 * (n22 - 2) - 1));
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/components/Entry/index.css.js
  var r18 = ".entry{isolation:isolate;box-sizing:border-box;min-height:var(--entry-min-height);max-height:inherit;height:inherit;line-height:1.15;color:var(--entry-color);clip-path:inset(var(--mask) round var(--entry-border-radius))}.entry-info-main,.entry-info-sub{word-break:break-word;font-variant-numeric:tabular-nums;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--entry-name-max-lines, 1);overflow:hidden}.entry-info-main+.entry-info-sub{margin-top:1px}.entry-info-main{font-size:var(--font-size-m);--skeleton-width: 8em;--skeleton-max-width: 75%}.entry-info-sub{--skeleton-max-width: 25%;font-size:var(--font-size-xs);font-weight:400;color:color-mix(in srgb,currentColor 50%,transparent)}.entry-back,.entry-front{--border-radius: var(--entry-border-radius)}.entry-back{--box-shadow: var(--entry-shadow);--background-color: var(--entry-background-color);--transition: box-shadow var(--_250ms) ease-out}.entry-front{z-index:1;--transition-duration: var(--_100ms);--transition: border var(--transition-duration) ease-in-out, background-color var(--transition-duration) ease-in-out;--border-top: var(--entry-border-top);--border-right: var(--entry-border-right);--border-bottom: var(--entry-border-bottom);--border-left: var(--entry-border-left);--background-color: var(--entry-overlay-color)}.entry{container-type:inline-size;container-name:entry}.entry .entry-info{pointer-events:none}.entry .entry-info>[layout=split]>*:nth-child(2){text-align:end;min-width:fit-content}.entry .entry-media{min-width:auto;min-height:auto}.entry .entry-media-controls{gap:var(--gap, var(--entry-padding));--opacity: 0}.entry .entry-media-controls[data-media-is-visible]{--opacity: 1}.entry .entry-media-controls .media-control>element-stack,.entry .entry-media-controls .media-control-group>element-stack{--_transition: opacity var(--_250ms) var(--_100ms) ease-in-out}:is(.entry .entry-media-controls .media-control>element-stack,.entry .entry-media-controls .media-control-group>element-stack)>.media-control-pane{--transition: var(--_transition)}:is(.entry .entry-media-controls .media-control>element-stack,.entry .entry-media-controls .media-control-group>element-stack)>*:not(.media-control-pane){opacity:var(--opacity);transition:var(--_transition)}.entry .media-control-pane{--border-radius: var(--panel-border-radius);--backdrop-filter: var(--panel-backdrop-filter);--background-color: var(--panel-background-color)}.entry .media-control-group{flex:1}.entry .media-control-group>element-stack{gap:var(--entry-padding)}.entry .justify-content-start{justify-content:start}.entry .justify-content-end{justify-content:end}.entry .media-scrubber{flex:1}@container entry (width < 200px){.entry .media-time-indicator{display:none}}@container entry (width < 120px){.entry .media-scrubber{display:none}}";

  // node_modules/filepond/esm/elements/FilePondEntryList/components/Entry/index.js
  c16(r18, "entry-list");

  // node_modules/filepond/esm/templates/common/index.js
  function u18(t24) {
    return !t24 || !t24.extensionState ? [] : Object.values(t24.extensionState);
  }
  function A17(t24, e22) {
    return u18(t24).find((n22) => h3(n22, e22));
  }
  function B9(t24, e22) {
    return u18(t24).find((n22) => n22.actions?.includes(e22));
  }
  function j10(t24, e22) {
    return !!A17(t24, e22);
  }
  function P11(t24, e22) {
    return !!B9(t24, e22);
  }
  function v13(t24, e22) {
    return !!u18(t24).find(
      (n22) => n22.status && e22.includes(n22.status.code)
    );
  }
  function I13(t24, e22) {
    const r24 = u18(t24);
    for (const n22 of r24)
      if (n22.status && e22.includes(n22.status.code))
        return n22.status;
  }
  function J5(t24) {
    return {
      ...t24,
      component: sn,
      props: (e22, { reduceMotion: r24, springOptions: n22 }) => ({
        springOptions: n22,
        reduceMotion: r24,
        ...t24.props
      })
    };
  }
  function L7(t24) {
    const { key: e22, class: r24, part: n22 } = t24 || {};
    return {
      key: e22,
      component: Y5,
      data: ({ visualRect: i21 } = b) => ({ visualRect: i21 }),
      props: ({ visualRect: i21 }) => ({
        part: n22,
        class: r24,
        width: i21.width,
        height: i21.height
      })
    };
  }
  function Y8(t24, e22) {
    let r24;
    return F(e22) ? r24 = (...n22) => {
      const i21 = e22(...n22);
      return c21(i21);
    } : e22.props ? F(e22.props) ? r24 = (...n22) => {
      const i21 = e22.props(...n22);
      return c21(i21);
    } : r24 = c21(e22.props) : r24 = c21(e22), {
      key: t24,
      component: Gt,
      props: r24
    };
  }
  function c21(t24) {
    const { icon: e22, label: r24, title: n22 } = t24;
    return {
      ...t24,
      label: o3(r24) ? r24 : o3(n22) ? n22 : o3(r24) ? r24 : e22,
      title: o3(n22) ? n22 : o3(r24) ? r24 : e22,
      icon: e22
    };
  }
  function l24(t24) {
    return t6({
      if: {
        test: t24,
        then: {
          // this will hold appended children
        }
      }
    });
  }
  function b15(t24) {
    if (E(t24))
      return (n22) => M(n22) && c2(n22.file) && t24.test(n22.file.type);
    const r24 = (o3(t24) ? t24.split(",") : u(t24) ? t24 : []).map((n22) => {
      if (/^(dir|directory|folder)$/.test(n22))
        return (i21) => C(i21);
      if (n22 === "file")
        return (i21) => M(i21);
      if (n22.startsWith("."))
        return (i21) => M(i21) && c2(i21.file) && i21.file.name.endsWith(n22);
      if (n22.endsWith("*") || /^(audio|video|image|text)$/.test(n22)) {
        const i21 = n22.split("/")[0];
        return (p25) => M(p25) && c2(p25.file) && p25.file.type.toLowerCase().startsWith(i21);
      }
      return (i21) => M(i21) && c2(i21.file) && i21.file.type === n22;
    });
    return r24.length === 1 ? r24[0] : (n22) => r24.some((i21) => i21(n22));
  }
  function q9(t24) {
    const e22 = F(t24) ? t24 : b15(t24);
    return l24(({ entry: r24 }) => e22(r24));
  }
  function z9(t24) {
    const e22 = o(t24);
    return l24(
      ({ entry: r24 }) => e22.some((n22) => P11(r24, n22))
    );
  }

  // node_modules/filepond/esm/elements/components/BooleanInput/index-svelte.js
  var R7 = A10('<span class="icon"></span>');
  var T15 = A10("<boolean-input><label> </label> <input/> <!></boolean-input>", 2);
  A9(["change", "input"]);

  // node_modules/filepond/esm/elements/components/BooleanInput/index.css.js
  var n19 = "boolean-input{--input-size: 1em;--input-padding: .25em;--input-icon-size: var(--icon-size, calc(var(--input-size) * 2 / 3));--input-icon-stroke: var(--icon-stroke, 3.5);--input-icon-color: var(--icon-color, currentColor);--input-focus-color: var(--focus-color, currentColor);--input-focus-width: 2px;--input-font-size: .75em;--input-background-color: var( --background-color, color-mix(in srgb, currentColor 15%, transparent) );--input-transition-duration: var(--_100ms);display:inline-grid;align-items:center;justify-items:center;grid-template-columns:auto auto;grid-template-rows:auto;pointer-events:auto;-webkit-user-select:none;user-select:none}boolean-input input,boolean-input label{cursor:pointer;font-size:var(--input-font-size)}boolean-input:has(label:not(.implicit)){gap:.375em}boolean-input .icon,boolean-input input{font-size:1em;display:block;margin:0;padding:0;width:var(--input-size);height:var(--input-size);border:0;grid-row:1;grid-column:1;outline:none}boolean-input input{margin:var(--input-padding);appearance:none;border-radius:.25em;background-color:var(--input-background-color);box-shadow:0 0 0 0 transparent;transition:box-shadow var(--input-transition-duration) ease-in-out,background-color var(--input-transition-duration) ease-in-out}boolean-input input:hover,boolean-input input:focus-visible{box-shadow:0 0 0 var(--input-focus-width) var(--input-focus-color)}boolean-input .icon{pointer-events:none;stroke-width:var(--input-icon-stroke);width:var(--input-icon-size);height:var(--input-icon-size)}boolean-input .icon>svg{display:block;width:100%;height:100%}boolean-input .icon{pointer-events:none;color:transparent;transform:scale(.75);transition:color var(--input-transition-duration) ease-in-out,transform var(--_200ms) ease-in-out}boolean-input input:checked+.icon{color:var(--input-icon-color);transform:scale(1)}";

  // node_modules/filepond/esm/elements/components/BooleanInput/index.js
  c16(n19);

  // node_modules/filepond/esm/elements/components/ElementSkeleton/index.css.js
  var e20 = 'element-skeleton{--skeleton-color: currentColor;--skeleton-duration: var(--_500ms);--skeleton-radius: .125em;--skeleton-delay: calc(var(--skeleton-offset, 0) * -.1s);--skeleton-visibility: 0;--skeleton-rag: calc(mod(var(--skeleton-offset, 0), 4)*1em) ;--skeleton-width: 1em;--skeleton-max-width: 1em;position:relative;display:block;min-height:1lh;--transition-duration: var(--_250ms);transition:color var(--transition-duration) ease-out}element-skeleton:not([ready]){min-width:var(--skeleton-width)}element-skeleton>skeleton-pane,element-skeleton>skeleton-pane:before{position:absolute;inset:0}element-skeleton>skeleton-pane{max-width:var(--skeleton-max-width);opacity:0;transition:opacity var(--transition-duration) calc((.1s + 25ms * var(--skeleton-offset, 0)) * var(--animate, 1)) ease-in-out}element-skeleton>skeleton-pane:before{content:"";box-sizing:border-box;background-clip:content-box;right:calc(var(--skeleton-rag));border-radius:var(--skeleton-radius);background-color:var(--skeleton-color);animation-name:skeleton-busy;animation-duration:var(--skeleton-duration);animation-delay:var(--skeleton-delay);animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate;opacity:calc(var(--skeleton-opacity) * var(--skeleton-visibility))}element-skeleton[ready]>skeleton-pane{opacity:0;max-width:none}element-skeleton[ready]:has(skeleton-pane){width:fit-content}:is(element-skeleton[active],element-skeleton[frozen])>skeleton-pane{opacity:1}element-skeleton[active]{color:transparent}element-skeleton[frozen]>skeleton-pane:before{animation-play-state:paused}@keyframes skeleton-busy{0%{opacity:.1}to{opacity:.2}}';

  // node_modules/filepond/esm/elements/components/ElementSkeleton/index.js
  var o27 = 0;
  function p19() {
    return o27++;
  }
  c16(e20);

  // node_modules/filepond/esm/elements/components/TextInput/index-svelte.js
  var S15 = A10("<input/>");
  A9(["input"]);

  // node_modules/filepond/esm/elements/components/TextInput/index.css.js
  var s19 = "";

  // node_modules/filepond/esm/elements/components/TextInput/index.js
  c16(s19);

  // node_modules/filepond/esm/elements/components/FilenameInput/index.css.js
  var i17 = "filename-input{--input-transition-duration: var(--_150ms);display:inline-flex;width:min(var(--value-width),calc(100% + var(--extension-width)));white-space:nowrap}filename-input input{pointer-events:all;width:min(var(--value-width),100%);transition:background-color var(--input-transition-duration) ease-out}filename-input input:focus-visible,filename-input input:hover{background-color:color-mix(in srgb,currentColor 15%,transparent)}filename-input:focus-within{width:min(var(--value-width),100%)}filename-input[data-overflow] input{text-overflow:ellipsis}filename-input[data-overflow] span{visibility:hidden}filename-input[data-overflow] input:focus-visible+span{visibility:visible}filename-input span{display:inline-block;color:currentColor;background-color:transparent}filename-input .measure-island{position:absolute;top:0;left:0;width:0;height:0;contain:strict;overflow:hidden}filename-input .measure{box-sizing:border-box;pointer-events:none;position:absolute;white-space:pre}";

  // node_modules/filepond/esm/elements/components/FilenameInput/index.js
  c16(i17);

  // node_modules/filepond/esm/elements/components/ProgressIndicator/index.css.js
  var r19 = 'progress-indicator{--_progress-color: var(--progress-color, currentColor);--_track-color: var(--track-color, color-mix(in srgb, var(--_progress-color) 25%, transparent));--_track-size: var(--track-size, var(--size, 1.5em));--_track-border-radius: var(--track-border-radius, var(--border-radius, 0));--_progress-cap: var(--progress-cap, round);--_indeterminate-cycle-duration: var(--indeterminate-cycle-duration, .5s);--_stroke-width: var(--progress-stroke, 1.75);display:block;background:transparent;pointer-events:none;overflow:hidden;border-radius:var(--_track-border-radius)}progress-indicator div,progress-indicator svg{display:block;width:100%;height:100%}progress-indicator progress{clip:rect(0 0 0 0);clip-path:inset(50%);height:1px;overflow:hidden;position:absolute;white-space:nowrap;width:1px}progress-indicator[shape=line]{width:100%;height:calc(var(--_stroke-width) * 1px)}progress-indicator[shape=line] rect{x:0;y:calc(50% - (var(--_stroke-width) * .5px));width:100%;height:calc(var(--_stroke-width) * 1px);rx:calc(var(--_stroke-width) * .5px);fill:var(--_progress-color);transition:width var(--_indeterminate-cycle-duration) linear}progress-indicator[shape=line] rect:first-of-type{fill:var(--_track-color)}progress-indicator[shape=line] progress:not(:indeterminate)~div rect:last-of-type{x:calc(var(--_offset) * 1px);width:calc(var(--_progress) * 100%);transition:none}progress-indicator[shape=line] progress:indeterminate~div{--_f: max(0, var(--_flip));--_from: translateX(calc(75% - (var(--_f) * 75%)));--_to: translateX(calc(var(--_f) * 75%))}progress-indicator[shape=line] progress:indeterminate~div rect:last-of-type{--_flip: 1;animation:progress-indicator-busy var(--_indeterminate-cycle-duration) infinite alternate ease-in-out;width:25%}progress-indicator[shape=circle],progress-indicator[shape=rectangle]{width:var(--_track-size);height:var(--_track-size)}:is(progress-indicator[shape=circle],progress-indicator[shape=rectangle]) div{transform-origin:center center}:is(progress-indicator[shape=circle],progress-indicator[shape=rectangle]) g rect,:is(progress-indicator[shape=circle],progress-indicator[shape=rectangle]) g circle{fill:none;stroke:var(--_progress-color);stroke-width:var(--_stroke-width);stroke-linecap:var(--_progress-cap)}:is(progress-indicator[shape=circle],progress-indicator[shape=rectangle]) g rect:first-of-type,:is(progress-indicator[shape=circle],progress-indicator[shape=rectangle]) g circle:first-of-type{stroke:var(--_track-color)}progress-indicator[shape=circle] g circle{--r: calc(var(--_size) * .5);r:calc((var(--r) - var(--_stroke-width) * .5) * 1px);cx:calc(var(--r) * 1px);cy:calc(var(--r) * 1px)}progress-indicator[shape=circle] progress:not(:indeterminate)~div{transform:scaleX(var(--_flip)) rotate(calc(var(--_offset) * 1rad))}progress-indicator[shape=circle] progress:not(:indeterminate)~div g circle:last-of-type{stroke-dashoffset:calc(1 - var(--_progress));stroke-dasharray:1}progress-indicator[shape=circle] progress:indeterminate~div{--_from: rotate(0deg);--_to: rotate(360deg);animation:progress-indicator-busy var(--_indeterminate-cycle-duration) infinite linear}progress-indicator[shape=circle] progress:indeterminate~div g circle:last-of-type{transition:stroke-dashoffset var(--_indeterminate-cycle-duration) ease-out,stroke-dasharray var(--_indeterminate-cycle-duration) ease-out;stroke-dashoffset:-1;stroke-dasharray:.5}progress-indicator[shape=rectangle] div{transform:scaleX(var(--_flip))}progress-indicator[shape=rectangle] mask rect:last-of-type{stroke-width:var(--_stroke-width)}progress-indicator[shape=rectangle] mask rect:last-of-type,progress-indicator[shape=rectangle] g rect{--_o: calc(var(--_stroke-width) * .5px);x:var(--_o);y:var(--_o);--_s: calc((var(--_size) - var(--_stroke-width)) * 1px);width:var(--_s);height:var(--_s);rx:calc(var(--_border-radius) * 1px)}progress-indicator[shape=rectangle] progress:not(:indeterminate)~div{-webkit-mask:none!important;mask:none!important}progress-indicator[shape=rectangle] progress:not(:indeterminate)~div g rect:last-of-type{stroke-dashoffset:calc((var(--_offset) + var(--_center)) * 1px);stroke-dasharray:calc(var(--_progress) * 1px) calc((1 - var(--_progress)) * 1px)}progress-indicator[shape=rectangle] progress:indeterminate~div g rect:last-of-type{display:none}progress-indicator[shape=rectangle] progress:indeterminate~div:before{--_from: rotate(-220deg);--_to: rotate(140deg);content:"";position:absolute;inset:-25% 50% -25% -25%;background:var(--_progress-color);transform-origin:100% center;animation:progress-indicator-busy var(--_indeterminate-cycle-duration) infinite linear}@keyframes progress-indicator-busy{0%{transform:scaleX(var(--_flip)) var(--_from)}to{transform:scaleX(var(--_flip)) var(--_to)}}@keyframes progress-indicator-loop{0%{stroke-dashoffset:1}to{stroke-dashoffset:0}}';

  // node_modules/filepond/esm/elements/components/ProgressIndicator/index.js
  c16(r19);

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryActivityIndicator/index.css.js
  var t16 = "entry-activity-indicator{display:block}entry-activity-indicator .button-pile .button{--btn-background-color: transparent !important;--btn-backdrop-filter: none !important}entry-activity-indicator .button[data-state=intro]{opacity:0;--btn-icon-transform: scale(.9) var(--indicator-button-intro, translateX(0))}entry-activity-indicator .button[data-state=idle]{--btn-icon-transform: scale(1) var(--indicator-button-idle, translateX(0))}entry-activity-indicator .button[data-state=outro]{opacity:0;--btn-icon-transform: scale(.9) var(--indicator-button-outro, translateX(0))}entry-activity-indicator .button-pile{z-index:1;align-self:flex-start;background-color:var(--btn-background-color);border-radius:var(--btn-border-radius);-webkit-backdrop-filter:var(--btn-backdrop-filter);backdrop-filter:var(--btn-backdrop-filter)}entry-activity-indicator progress-indicator{--progress-color: var(--btn-color, currentColor);--track-size: calc(var(--btn-size, 1.5em) - .25em);--border-radius: calc(var(--btn-border-radius) - .125em);transition:none;pointer-events:none}entry-activity-indicator element-stack{opacity:0;transition:opacity var(--_200ms) ease-out}entry-activity-indicator element-stack>*:not(element-stack){display:flex;justify-content:center;align-items:center;z-index:1;pointer-events:none}entry-activity-indicator element-stack:not(:empty){opacity:1}";

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryActivityIndicator/index.js
  c16(t16, "entry-list");

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryStatus/index.css.js
  var s20 = "entry-status{isolation:isolate;z-index:1;pointer-events:none}.entry-status-message{--ci: color-mix(in hsl, var(--cb) 60%, black);--cf: color-mix(in srgb, var(--cb) 40%, black)}.entry-status-message[data-type=info]{--cb: var(--status-info);--i: var(--status-info-icon, var(--ci));--f: var(--status-info-foreground, var(--cf));--b: var(--status-info-background, var(--cb))}.entry-status-message[data-type=success]{--cb: var(--status-success);--i: var(--status-success-icon, var(--ci));--f: var(--status-success-foreground, var(--cf));--b: var(--status-success-background, var(--cb))}.entry-status-message[data-type=warning]{--cb: var(--status-warning);--i: var(--status-warning-icon, var(--ci));--f: var(--status-warning-foreground, var(--cf));--b: var(--status-warning-background, var(--cb))}.entry-status-message[data-type=error]{--cb: var(--status-error);--i: var(--status-error-icon, var(--ci));--f: var(--status-error-foreground, var(--cf));--b: var(--status-error-background, var(--cb))}.entry-status-message[data-type=system]{--cb: var(--status-system);--i: var(--status-system-icon, var(--ci));--f: var(--status-system-foreground, var(--cf));--b: var(--status-system-background, var(--cb))}.entry-status-message-content{display:flex;align-items:center;line-height:1.25;padding:var(--entry-padding);color:var(--f)}.entry-status-message-content svg{color:var(--i);stroke-width:1.5;flex-shrink:0;width:1.5em;height:1em;margin-right:.5em}.entry-status-message-content span{font-size:var(--font-size-m);pointer-events:auto}.entry-status-message element-pane{background-color:var(--b);--border-radius: unset;--border: unset}";

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryStatus/index.js
  c16(s20, "entry-list");

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryList/index.css.js
  var t17 = ".entry-list{contain:layout;padding-bottom:var(--_detached-entry-spacing)}";

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryList/index.js
  c16(t17, "entry-list");

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryListItem/index.css.js
  var t18 = ".entry-list-item{isolation:isolate;--entry-border-top: var(--entry-border);--entry-border-right: var(--entry-border);--entry-border-bottom: var(--entry-border);--entry-border-left: var(--entry-border)}.entry-list-item[data-detached]{position:fixed;width:var(--_detached-entry-width);height:var(--_detached-entry-height)}.entry-list-item[data-render-above]{z-index:1}.entry-list-item[data-render-below]{z-index:-1}.entry-list-item[data-dragging] *{pointer-events:none!important}.entry-list-item[data-dragging]>div{z-index:2147483647}.entry-list-item:empty{min-height:var(--entry-min-height);opacity:1;transition:opacity 50ms steps(1,jump-end)}@starting-style{.entry-list-item:empty{opacity:0}}";

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryListItem/index.js
  c16(t18, "entry-list");

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryListItemPlaceholder/index-svelte.js
  function w12(a25, t24) {
    C4(t24, true);
    let i21 = er(t24, "tag", 3, "li"), r24 = er(t24, "onmeasureitem", 3, t7);
    function n22(e22) {
      r24()(t24.id, t24.index, l19(e22));
    }
    l11(() => {
      r24()(t24.id, t24.index, void 0);
    });
    var m19 = P5(), f17 = h9(m19);
    k3(f17, i21, false, (e22, E12) => {
      d11(e22, () => P6({ onmeasure: n22 })), kt(e22, () => ({ class: t24.class, part: t24.part }));
    }), $4(a25, m19), O4();
  }

  // node_modules/filepond/esm/common/entry.js
  function l25(e22) {
    return e22.filter((t24) => t24.status).map((t24) => t24.status);
  }
  function f14(e22, t24) {
    const n22 = e22.filter((s23) => s23.status).find(
      (s23) => t24.includes(
        //@ts-ignore (we only get extensions that have a status)
        s23.status.code
      )
    );
    return n22 ? n22.status : t24.includes(null) ? { progress: null } : null;
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/contexts/entryContext.js
  var t19 = {};
  function x11(n22) {
    g5(t19, n22);
  }
  function C15() {
    return d8(t19);
  }

  // node_modules/filepond/esm/elements/components/ProgressIndicator/index-svelte.js
  var Be = D5("<rect></rect><rect></rect>", 1);
  var Ne = D5('<g><circle></circle><circle pathLength="1"></circle></g>');
  var We = D5('<mask><rect width="100%" height="100%" fill="black"></rect><rect x="0" y="0" stroke="white"></rect></mask><g><rect></rect><rect pathLength="1"></rect></g>', 1);
  var je = A10('<progress-indicator><progress></progress> <div><svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><!></svg></div></progress-indicator>', 2);
  function st2(oe5, a25) {
    C4(a25, true);
    const i21 = { Line: "line", Circle: "circle", Rectangle: "rectangle" };
    let se = er(a25, "class", 3, void 0), q12 = er(a25, "max", 3, 1), ce3 = er(a25, "label", 3, "Busy"), fe4 = er(a25, "direction", 3, "normal"), K8 = er(a25, "shape", 3, "auto"), Q8 = er(a25, "oncomplete", 3, void 0), X4 = er(a25, "onchange", 3, void 0), B14 = er(a25, "precision", 3, 3), N13 = er(a25, "reduceMotion", 3, false);
    function Y10(t24) {
      return t24.substring(7).slice(0, -1).split(",");
    }
    function le(t24) {
      const r24 = Y10(t24);
      return Math.atan2(parseFloat(r24[1]), parseFloat(r24[0]));
    }
    function me2(t24) {
      const r24 = Y10(t24);
      return parseFloat(r24[4]);
    }
    let M14 = ue(void 0), h22 = ue(void 0);
    const ue4 = { stiffness: 0.1, damping: 0.7, precision: 1e-3 }, F14 = new c13(void 0, { precision: 0.01 }), C17 = new c13(0, ue4);
    let W7 = ue(void 0), P15 = ue(void 0);
    const de2 = we(() => fe4() === "reverse" ? -1 : 1), Z7 = we(() => m(a25.value)), I18 = we(() => Pf(Z7) && a25.value !== 1 / 0);
    Fn(() => {
      F14.set(Pf(I18) ? a25.value : 0.5, { instant: N13() });
    }), Fn(() => {
      X4() && Pf(I18) && X4()(Math.min(a25.value, F14.current));
    });
    function ge3(t24, r24) {
      if (!t24)
        return;
      const s23 = getComputedStyle(t24).getPropertyValue("transform"), u23 = (r24 === i21.Circle ? le : me2)(s23);
      C17.set(u23, { instant: true });
      let d24;
      r24 === i21.Circle ? d24 = u23 > Math.PI / 2 ? Math.PI * 4 : Math.PI * 2 : d24 = 0, C17.set(d24, { instant: N13() });
    }
    function ve2(t24) {
      if (!t24)
        return;
      const r24 = parseFloat(getComputedStyle(t24).getPropertyValue("stroke-dashoffset"));
      C17.set(r24, { instant: true });
      const s23 = r24 < 0.5 ? -1 : 0;
      C17.set(s23, { instant: N13() });
    }
    function pe2(t24, r24) {
      const s23 = Math.min(r24, t24 / 2), _13 = 4 * (t24 - 2 * s23), u23 = 2 * Math.PI * s23, d24 = _13 + u23;
      return -((t24 / 2 - s23) / d24);
    }
    Fn(() => {
      Pf(I18) ? (Pf(W7) === false && (Pf(m19) === i21.Rectangle ? ve2(Pf(h22)) : ge3(Pf(m19) === i21.Circle ? Pf(P15) : Pf(h22), Pf(m19))), X(W7, true)) : X(W7, false);
    });
    const he = we(() => Pf(I18) ? o21(F14.current, 0, q12()) : void 0);
    Fn(() => {
      Pf(M14) && (Pf(I18) ? Pf(M14).setAttribute("value", Pf(he).toFixed(B14())) : Pf(M14).removeAttribute("value"));
    }), Fn(() => {
      Q8() && _e2(a25.value, F14.current);
    });
    function _e2(t24, r24) {
      t24 < 1 || Math.round(r24) < q12() || Q8()?.();
    }
    let D16 = ue(void 0);
    const L12 = we(() => Pf(D16) ? getComputedStyle(Pf(D16)) : void 0), j16 = we(() => !!Pf(L12)), o32 = we(() => Pf(j16) ? parseFloat(Pf(L12).getPropertyValue("height")) : void 0), l29 = we(() => Pf(j16) ? parseFloat(Pf(L12).getPropertyValue("border-radius")) : void 0), $14 = we(() => Pf(j16) ? parseFloat(Pf(L12).getPropertyValue("--_stroke-width")) : void 0), xe2 = we(() => m(Pf(o32)) && m(Pf(l29)) ? pe2(Pf(o32), Pf(l29)) : void 0), m19 = we(() => K8() !== "auto" ? K8() : !m(Pf(l29)) || !m(Pf(o32)) ? i21.Circle : Pf(l29) < Pf(o32) * 0.5 ? i21.Rectangle : i21.Circle), ee2 = `mask_${g2()}`, te3 = we(() => N() && Pf(o32) && Pf(l29) && Pf($14) ? `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'><rect width='100%' height='100%' fill='black'/><rect width='${Pf(o32)}' height='${Pf(o32)}' rx='${Pf(l29)}' stroke='white' stroke-width='${Pf($14) * 2}'/></svg>` : void 0);
    Fn(() => {
      Pf(P15) && Pf(m19) === i21.Rectangle && (Pf(P15).style.mask = Pf(te3) ? `url("${Pf(te3)}") luminance` : `url(#${ee2})`);
    });
    var be4 = { ProgressIndicatorShape: i21 }, re3 = P5(), ke = h9(re3);
    {
      var we2 = (t24) => {
        var r24 = je();
        gn(() => Ut(r24, "shape", Pf(m19)));
        var s23 = T4(r24);
        Y4(s23, (n22) => X(M14, n22), () => Pf(M14));
        var _13 = y6(s23, 2);
        let u23;
        var d24 = T4(_13), ae2 = T4(d24);
        {
          var ye2 = (n22) => {
            var g12 = Be(), z12 = y6(h9(g12));
            Y4(z12, (E12) => X(h22, E12), () => Pf(h22)), $4(n22, g12);
          }, Me2 = (n22) => {
            var g12 = P5(), z12 = h9(g12);
            {
              var E12 = (x16) => {
                var S18 = Ne(), R12 = y6(T4(S18));
                gn(() => I7(R12, "transform", `rotate(-90) translate(-${Pf(o32)})`)), $4(x16, S18);
              }, Fe2 = (x16) => {
                var S18 = We(), R12 = h9(S18), G10 = y6(T4(R12)), Ce2 = y6(R12), Pe = y6(T4(Ce2));
                Y4(Pe, (Ie2) => X(h22, Ie2), () => Pf(h22)), gn(() => {
                  I7(R12, "id", ee2), I7(G10, "width", Pf(o32)), I7(G10, "height", Pf(o32)), I7(G10, "rx", Pf(l29));
                }), $4(x16, S18);
              };
              p10(z12, (x16) => {
                Pf(m19) === i21.Circle ? x16(E12) : Pf(m19) === i21.Rectangle && x16(Fe2, 1);
              });
            }
            $4(n22, g12);
          };
          p10(ae2, (n22) => {
            Pf(m19) === i21.Line ? n22(ye2) : Pf(o32) && n22(Me2, 1);
          });
        }
        Y4(_13, (n22) => X(P15, n22), () => Pf(P15)), Y4(r24, (n22) => X(D16, n22), () => Pf(D16)), gn(
          (n22, g12) => {
            p11(r24, 1, L4(se())), I7(s23, "aria-label", ce3()), I7(s23, "max", q12()), u23 = e8(_13, "", u23, {
              "--_size": Pf(o32),
              "--_border-radius": Pf(l29),
              "--_offset": n22,
              "--_center": Pf(xe2),
              "--_progress": g12,
              "--_flip": Pf(de2)
            });
          },
          [
            () => C17.current?.toFixed(B14()),
            () => F14.current?.toFixed(B14())
          ]
        ), $4(t24, r24);
      };
      p10(ke, (t24) => {
        Pf(Z7) && t24(we2);
      });
    }
    return $4(oe5, re3), O4(be4);
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryActivityIndicator/index-svelte.js
  var ht2 = A10("<div><!></div>");
  var _t = A10("<!><!>", 1);
  function Ut2(I18, s23) {
    C4(s23, true);
    let R12 = er(s23, "class", 3, void 0), w17 = er(s23, "part", 3, void 0), A20 = er(s23, "buttonPart", 3, void 0), F14 = er(s23, "states", 19, () => []);
    const j16 = we(R12), q12 = we(w17), g12 = we(A20);
    let l29;
    const b20 = we(x8), V5 = we(() => Pf(b20).locale), P15 = we(() => Pf(b20).reduceMotion), D16 = we(() => Pf(b20).springOptions), H10 = C15(), K8 = we(() => Object.values(H10.current.extensionState));
    function T18(r24, e22) {
      if (r24.length) {
        for (const o32 of r24) {
          const u23 = f14(e22, o32.codes);
          if (!u23)
            continue;
          const h22 = o32.button, _13 = o32.progress ? { ...o32.progress, value: u23.progress } : null;
          return { button: h22, progress: _13 };
        }
        return null;
      }
    }
    const S18 = we(() => T18(F14(), Pf(K8))), z12 = we(() => Pf(S18)?.progress), G10 = we(() => J8(Pf(S18)?.button)), a25 = v10(
      // should update value?
      (r24, e22) => r24 && e22 ? !d(r24.props, e22.props) : r24 !== e22,
      // $derived
      () => Pf(G10)
    );
    function J8(r24) {
      if (!r24)
        return;
      const e22 = { part: Pf(g12), ...r24.props };
      return { component: Gt, ...r24, props: e22 };
    }
    function Q8(r24, e22) {
      if (!r24)
        return;
      const { label: o32 } = r24;
      return {
        ...r24,
        label: D8(o32, e22, e22.busy)
      };
    }
    const y16 = we(() => Q8(Pf(z12), Pf(V5))), v19 = new c13(0);
    Fn(() => {
      v19.set(Pf(y16) ? 1 : 0, { instant: Pf(P15) });
    });
    let k10 = ue(void 0);
    Fn(() => {
      Pf(y16) && X(k10, { ...Pf(y16) });
    });
    function U12(r24) {
      return !Pf(n22).at(-1) ? false : Pf(n22).at(-1)?.props.icon !== r24.props.icon;
    }
    function W7(r24) {
      if (!Pf(n22).length)
        return false;
      const { props: e22 } = Pf(n22).at(-1), { props: o32 } = r24;
      return e22.icon === o32.icon && e22.title === o32.title && e22.label === o32.label && e22.onclick.toString() === o32.onclick.toString();
    }
    let n22 = ue([]);
    Fn(() => {
      if (!(!a25.current && !Pf(n22).length)) {
        if (!a25.current) {
          X(n22, []);
          return;
        }
        Hf(() => {
          if (W7(a25.current))
            return X(n22, Pf(n22).map((e22) => e22.key === a25.current.key ? a25.current : e22));
          const r24 = U12(a25.current);
          X(n22, Pf(n22).map((e22) => ({
            ...e22,
            props: {
              ...e22.props,
              inert: true,
              autofocus: false,
              dataset: { state: r24 ? "outro" : "idle" }
            }
          })).filter((e22, o32, u23) => o32 > u23.length - 2)), X(n22, [
            ...Pf(n22),
            {
              ...a25.current,
              props: {
                ...a25.current.props,
                inert: r24,
                autofocus: f17,
                dataset: { state: r24 ? "intro" : "idle" }
              }
            }
          ]), r24 && requestAnimationFrame(() => {
            X(n22, Pf(n22).map((e22, o32, u23) => ({
              ...e22,
              props: {
                ...e22.props,
                inert: o32 < u23.length - 1,
                autofocus: f17,
                dataset: { state: o32 < u23.length - 1 ? "outro" : "idle" }
              }
            })));
          });
        });
      }
    });
    const B14 = we(() => Pf(n22).length ? [
      {
        key: "entry-activity-indicator-buttons",
        tag: "element-stack",
        attrs: {
          layout: "pile",
          class: "button-pile",
          part: `${Pf(g12)}-pile`
        },
        children: Pf(n22)
      }
    ] : []);
    let f17 = false;
    c10(() => {
      if (!l29)
        return;
      const r24 = [
        O9(l29, "focusin", () => {
          f17 = true;
        }),
        O9(l29, "focusout", () => {
          f17 = false;
        })
      ];
      return () => {
        r24.forEach((e22) => e22());
      };
    }), sn(I18, {
      tag: "entry-activity-indicator",
      get class() {
        return Pf(j16);
      },
      subtag: "element-stack",
      subattrs: { layout: "pile" },
      onroot: (r24) => l29 = r24,
      get part() {
        return Pf(q12);
      },
      get reduceMotion() {
        return Pf(P15);
      },
      get springOptions() {
        return Pf(D16);
      },
      children: (r24, e22) => {
        var o32 = _t(), u23 = h9(o32);
        {
          var h22 = (c25) => {
            fe2(c25, {
              get springOptions() {
                return s23.subNodeListProps.springOptions;
              },
              get reduceMotion() {
                return s23.subNodeListProps.reduceMotion;
              },
              get routes() {
                return s23.subNodeListProps.routes;
              },
              get resources() {
                return s23.subNodeListProps.resources;
              },
              get propResourceMap() {
                return s23.subNodeListProps.propResourceMap;
              },
              get data() {
                return s23.subNodeListProps.data;
              },
              get context() {
                return s23.subNodeListProps.context;
              },
              get beforeRenderNode() {
                return s23.subNodeListProps.beforeRenderNode;
              },
              get nodes() {
                return Pf(B14);
              }
            });
          };
          p10(u23, (c25) => {
            Pf(B14).length && c25(h22);
          });
        }
        var _13 = y6(u23);
        {
          var X4 = (c25) => {
            var m19 = ht2();
            let x16;
            var Y10 = T4(m19);
            st2(Y10, rr(() => Pf(k10), {
              get reduceMotion() {
                return Pf(P15);
              }
            })), gn(() => {
              I7(m19, "part", `${Pf(g12)}-pile`), x16 = e8(m19, "", x16, { opacity: v19.current });
            }), $4(c25, m19);
          };
          p10(_13, (c25) => {
            v19.current > 0 && c25(X4);
          });
        }
        $4(r24, o32);
      },
      $$slots: { default: true }
    }), O4();
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryStatus/index-svelte.js
  var yt2 = A10('<span class="icon"></span>');
  var bt2 = A10("<!> <span> </span> <!>", 1);
  var wt = A10("<entry-status><ul></ul></entry-status>", 2);
  function Qt(k10, i21) {
    C4(i21, true);
    let M14 = er(i21, "class", 3, void 0), I18 = er(i21, "part", 3, void 0), T18 = er(i21, "id", 3, void 0);
    const j16 = we(T18), A20 = we(M14), F14 = we(I18), m19 = we(x8), L12 = we(() => Pf(m19).assets), W7 = we(() => Pf(m19).locale), q12 = we(() => Pf(m19).reduceMotion), z12 = we(() => Pf(m19).springOptions), B14 = C15(), D16 = we(() => Object.values(B14.current.extensionState)), G10 = { error: 5, warning: 4, success: 3, info: 2, system: 1 };
    function H10({ code: e22, subcode: o32, type: a25, values: d24 }, n22, p25) {
      const u23 = O7({ code: e22, subcode: o32, values: d24 }, n22), c25 = U4({ type: a25 }, n22, p25);
      if (!(!u23 || !c25))
        return { weight: G10[a25], code: e22, type: a25, icon: c25, text: u23 };
    }
    const x16 = we(() => y(y(l25(Pf(D16))).map((e22) => H10(e22, Pf(W7), Pf(L12)))).sort((e22, o32) => e22.weight < o32.weight ? 1 : -1));
    var y16 = P5(), J8 = h9(y16);
    {
      var K8 = (e22) => {
        var o32 = wt();
        gn(() => Ut(o32, "part", Pf(F14))), gn(() => Ut(o32, "id", Pf(j16)));
        var a25 = T4(o32);
        Te2(a25, 21, () => Pf(x16), Ae, (d24, n22) => {
          let p25 = () => Pf(n22).icon, u23 = () => Pf(n22).text, c25 = () => Pf(n22).type;
          {
            const N13 = (U12, V5) => {
              let g12 = () => (V5?.()).visualRect;
              var b20 = bt2(), w17 = h9(b20);
              {
                var X4 = (s23) => {
                  var S18 = yt2();
                  d11(S18, () => o19({ svg: p25() })), $4(s23, S18);
                };
                p10(w17, (s23) => {
                  p25() && s23(X4);
                });
              }
              var E12 = y6(w17, 2), Y10 = S4(E12, true), Z7 = y6(E12, 2);
              {
                var $14 = (s23) => {
                  Y5(s23, {
                    get width() {
                      return g12().width;
                    },
                    get height() {
                      return g12().height;
                    }
                  });
                };
                p10(Z7, (s23) => {
                  g12() && s23($14);
                });
              }
              gn(() => K3(Y10, u23())), $4(U12, b20);
            };
            let Q8 = we(() => ({ type: c25() }));
            sn(d24, {
              tag: "li",
              class: "entry-status-message",
              subclass: "entry-status-message-content",
              get dataset() {
                return Pf(Q8);
              },
              get beforeRenderChildren() {
                return s13;
              },
              get reduceMotion() {
                return Pf(q12);
              },
              get springOptions() {
                return Pf(z12);
              },
              children: N13,
              $$slots: { default: true }
            });
          }
        }), gn(() => p11(o32, 1, L4(Pf(A20)))), $4(e22, o32);
      };
      p10(J8, (e22) => {
        Pf(x16).length && e22(K8);
      });
    }
    $4(k10, y16), O4();
  }

  // node_modules/filepond/esm/elements/attachments/transitions.js
  function m15(c25) {
    function e22(n22) {
      const { type: r24, target: o32, propertyName: s23 } = n22, t24 = c25[s23];
      if (!o32 || !t24)
        return;
      const i21 = getComputedStyle(o32).getPropertyValue(s23);
      F(t24) && t24(i21);
      const u23 = r24.substring(10);
      F(t24[u23]) && t24[u23](i21);
    }
    return (n22) => {
      const r24 = O9(n22, "transitionstart", e22), o32 = O9(n22, "transitionend", e22);
      return () => {
        r24(), o32();
      };
    };
  }

  // node_modules/filepond/esm/elements/components/ElementSkeleton/index-svelte.js
  var Q5 = A10("<skeleton-pane></skeleton-pane>", 2);
  var U9 = A10("<element-skeleton><!><!></element-skeleton>", 2);
  function ce2(S18, n22) {
    C4(n22, true);
    let x16 = er(n22, "class", 3, void 0), z12 = er(n22, "part", 3, void 0), A20 = er(n22, "isWaiting", 3, true), c25 = er(n22, "isFrozen", 3, false);
    const E12 = p19();
    let o32 = ue(void 0), m19 = ue(true), a25 = ue("active");
    const d24 = new MutationObserver(([t24]) => {
      _13(Pf(o32)) && (X(a25, "ready"), d24.disconnect());
    });
    let v19 = false;
    Fn(() => {
      v19 || (_13(Pf(o32)) ? (X(m19, false), X(a25, "ready")) : d24.observe(Pf(o32), { childList: true }), v19 = true);
    }), Fn(() => {
      !A20() && !c25() && (X(m19, false), X(a25, "ready")), c25() && X(a25, "frozen");
    });
    function _13(t24) {
      return Array.from(t24.childNodes).filter((s23) => s23.nodeType === 3 ? s23.textContent?.trim().length > 0 : s23.nodeType === 1 && s23.nodeName !== "SKELETON-PANE").length > 0;
    }
    const C17 = ["ready", "active", "frozen"];
    Fn(() => {
      M8(Pf(o32), C17), Pf(o32).setAttribute(Pf(a25), "");
    });
    let h22 = ue(false);
    l11(() => {
      d24.disconnect();
    });
    var i21 = U9();
    gn(() => Ut(i21, "part", z12()));
    let k10;
    var y16 = T4(i21);
    l20(y16, () => n22.children);
    var I18 = y6(y16);
    {
      var O12 = (t24) => {
        var p25 = Q5();
        d11(p25, () => m15({
          opacity: {
            end: (s23) => {
              s23 === "0" && X(h22, true);
            }
          }
        })), $4(t24, p25);
      };
      p10(I18, (t24) => {
        Pf(m19) && !Pf(h22) && t24(O12);
      });
    }
    Y4(i21, (t24) => X(o32, t24), () => Pf(o32)), gn(() => {
      p11(i21, 1, L4(x16())), k10 = e8(i21, "", k10, { "--skeleton-offset": E12 });
    }), $4(S18, i21), O4();
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/components/Entry/index-svelte.js
  var rt2 = /* @__PURE__ */ new Set([
    "$$slots",
    "$$events",
    "$$legacy",
    "children",
    "part",
    "class",
    "legendId",
    "dataset"
  ]);
  var ot = A10('<fieldset><legend class="implicit"> </legend> <!></fieldset> <!> <!>', 1);
  function bt3(h22, r24) {
    C4(r24, true);
    let _13 = er(r24, "part", 3, void 0), x16 = er(r24, "class", 3, void 0), S18 = er(r24, "legendId", 3, void 0), v19 = k2(r24, rt2), s23;
    const y16 = we(x16), b20 = we(_13);
    Fn(() => {
      x6(s23, r24.dataset);
    });
    const k10 = we(() => Pf(y16)), C17 = we(() => C10("entry", Pf(k10))), z12 = we(() => D9(v19)), d24 = x7(), o32 = we(() => d24.currentSize), i21 = we(() => d24.targetSize), E12 = C15(), P15 = we(() => E12.current.name), l29 = we(() => Pf(o32) && Pf(i21)), w17 = we(() => Pf(l29) ? Pf(i21).width - Pf(o32).width : 0), I18 = we(() => Pf(l29) ? Pf(i21).height - Pf(o32).height : 0), T18 = we(() => `0px ${Pf(w17)}px ${Pf(I18)}px 0px`);
    var c25 = ot(), n22 = h9(c25);
    kt(n22, () => ({
      class: Pf(C17),
      part: Pf(b20),
      ...Pf(z12),
      [g7]: { "--mask": Pf(T18) }
    }));
    var a25 = T4(n22), A20 = S4(a25, true), B14 = y6(a25, 2);
    l20(B14, () => r24.children), Y4(n22, (L12) => s23 = L12, () => s23);
    var f17 = y6(n22, 2);
    Y5(f17, rr({ class: "entry-back" }, () => Pf(o32)));
    var D16 = y6(f17, 2);
    Y5(D16, rr({ class: "entry-front" }, () => Pf(o32))), gn(() => {
      I7(a25, "id", S18()), K3(A20, Pf(P15));
    }), $4(h22, c25), O4();
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryListItem/index-svelte.js
  function Je(L12, r24) {
    C4(r24, true);
    let W7 = er(r24, "tag", 3, "li"), j16 = er(r24, "isDetached", 3, false), F14 = er(r24, "isRemoving", 3, false), H10 = er(r24, "isDraggable", 3, true), V5 = er(r24, "isDragging", 3, false), Y10 = er(r24, "isLastDraggedItem", 3, false), g12 = er(r24, "translation", 7);
    const k10 = we(Y10), m19 = we(V5), v19 = we(j16), P15 = we(F14), R12 = we(H10), E12 = we(() => r24.ariaDescribedby), d24 = we(() => r24.entry), O12 = we(x8), B14 = we(() => Pf(O12).animatedEntries), I18 = we(() => Pf(O12).entryAnimationProps), u23 = Object.freeze({ onspringcancel: t7, onspringcomplete: t7 });
    function G10(n22) {
      const { animation: i21, delayed: c25, oncancel: s23, oncomplete: l29 } = Pf(B14)[n22.id] ?? {};
      if (!Pf(I18)[i21])
        return u23;
      const {
        scale: se,
        opacity: de2,
        translation: ce3,
        opacityFrom: w17,
        scaleFrom: M14,
        translationFrom: C17,
        translationSpringOptions: le,
        scaleSpringOptions: ge3,
        opacitySpringOptions: me2
      } = Pf(I18)[i21], o32 = {
        scale: void 0,
        opacity: void 0,
        translation: void 0,
        translationSpringOptions: le,
        scaleSpringOptions: ge3,
        opacitySpringOptions: me2,
        onspringcancel() {
          s23();
        },
        onspringcomplete({ opacity: ue4, scale: pe2 }) {
          const x16 = m(o32.opacity) ? o32.opacity === ue4 : true;
          if (x16 && o32.opacity === 0) {
            l29();
            return;
          }
          const fe4 = m(o32.scale) ? o32.scale === pe2 : true;
          x16 && fe4 && l29();
        }
      };
      return c25 ? Object.assign(o32, {
        opacityFrom: w17,
        scaleFrom: M14,
        translationFrom: C17,
        onspringcomplete: t7
      }) : Object.assign(o32, {
        opacityFrom: w17,
        scaleFrom: M14,
        translationFrom: C17,
        scale: se,
        opacity: de2,
        translation: ce3
      });
    }
    const q12 = we(() => {
      const n22 = G10(Pf(d24));
      if (n22 === u23)
        return;
      Hf(() => {
        g12(g12() || n22.translation);
      });
      const {
        // not interested in these props
        translation: i21,
        onspringcancel: c25,
        // capture rest of props
        ...s23
      } = n22;
      return s23;
    });
    function J8(n22) {
      r24.onmeasureitem(r24.id, r24.index, n22);
    }
    x11({
      get current() {
        return Pf(d24);
      },
      get ariaId() {
        return `entry-${Pf(d24).id}`;
      }
    });
    const K8 = we(() => ({ id: Pf(d24).id, entry: Pf(d24) })), p25 = we(x8), Q8 = we(() => Pf(p25).locale), U12 = we(() => Pf(p25).reduceMotion), X4 = we(() => Pf(p25).springOptions);
    let f17 = ue(void 0), y16 = ue(void 0);
    const S18 = w7, Z7 = we(() => !!(Pf(f17) && Pf(y16))), $14 = we(() => Pf(Z7) ? n14(0, -S18, Pf(f17), Pf(y16) + S18 * 2) : void 0);
    function ee2(n22, i21, c25) {
      return !n22 || !i21 ? false : c25 ? true : d16(n22, i21);
    }
    let A20 = ue(void 0);
    function te3(n22) {
      X(A20, n22);
    }
    const _13 = we(() => !ee2(Pf(A20), Pf($14), Pf(v19))), ne = we(() => C10(r24.part, Pf(_13) ? "virtualized" : void 0, Pf(m19) ? "dragging" : void 0)), re3 = we(() => ({
      // Makes it possible to drag this item
      draggable: Pf(R12) ? "" : void 0,
      // Detach so doesn't take up room in list
      detached: Pf(v19) ? "" : void 0,
      // When true will prevent hover effects on elements in subtree
      dragging: Pf(m19) ? "" : void 0,
      // When set to true will increase z-index so renders above other items
      renderAbove: Pf(k10) ? "" : void 0,
      // When set to true will decrease z-index so renders below other items
      renderBelow: Pf(P15) ? "" : void 0
    })), ie = we(() => Pf(R12) ? {
      tabindex: 0,
      role: "listitem",
      "aria-roledescription": Pf(Q8).ariaItemRoleDescription,
      "aria-describedby": Pf(E12)
    } : { role: "listitem", "aria-describedby": Pf(E12) });
    function oe5(n22) {
      Pf(m19) && n22.focus({
        preventScroll: true,
        // @ts-ignore, we hide the focus ring because it looks horrible on mobile devices, when a user drags the item with keyboard interaction it should be clear from the item being lifted that the item has focus.
        focusVisible: false
      });
    }
    var ae2 = { EMPTY_ENTRY_ANIMATION: u23 };
    {
      let n22 = we(() => !Pf(_13));
      sn(L12, rr(
        {
          get id() {
            return r24.id;
          },
          get tag() {
            return W7();
          },
          get part() {
            return Pf(ne);
          },
          get dataset() {
            return Pf(re3);
          },
          get attrs() {
            return Pf(ie);
          },
          get class() {
            return r24.class;
          },
          get inert() {
            return Pf(P15);
          }
        },
        () => Pf(q12),
        {
          get translation() {
            return g12();
          },
          get shouldRenderChildren() {
            return Pf(n22);
          },
          onroot: oe5,
          onelementmeasure: J8,
          onmeasureabsoluterect: te3,
          get reduceMotion() {
            return Pf(U12);
          },
          get springOptions() {
            return Pf(X4);
          },
          children: (i21, c25) => {
            var s23 = P5(), l29 = h9(s23);
            l20(l29, () => r24.children, () => Pf(K8)), $4(i21, s23);
          },
          $$slots: { default: true }
        }
      ));
    }
    return w10("innerWidth", (n22) => X(f17, n22)), w10("innerHeight", (n22) => X(y16, n22)), O4(ae2);
  }

  // node_modules/filepond/esm/vendor/svelte/src/reactivity/map.js
  var M10 = class extends Map {
    /** @type {Map<K, Source<number>>} */
    #e = /* @__PURE__ */ new Map();
    #s = ue(0);
    #r = ue(0);
    #u = I4 || -1;
    /**
     * @param {Iterable<readonly [K, V]> | null | undefined} [value]
     */
    constructor(e22) {
      if (super(), e22) {
        for (var [s23, r24] of e22)
          super.set(s23, r24);
        this.#r.v = super.size;
      }
    }
    /**
     * If the source is being created inside the same reaction as the SvelteMap instance,
     * we use `state` so that it will not be a dependency of the reaction. Otherwise we
     * use `source` so it will be.
     *
     * @template T
     * @param {T} value
     * @returns {Source<T>}
     */
    #t(e22) {
      return I4 === this.#u ? ue(e22) : B3(e22);
    }
    /** @param {K} key */
    has(e22) {
      var s23 = this.#e, r24 = s23.get(e22);
      if (r24 === void 0)
        if (super.has(e22))
          r24 = this.#t(0), s23.set(e22, r24);
        else
          return Pf(this.#s), false;
      return Pf(r24), true;
    }
    /**
     * @param {(value: V, key: K, map: Map<K, V>) => void} callbackfn
     * @param {any} [this_arg]
     */
    forEach(e22, s23) {
      this.#i(), super.forEach(e22, s23);
    }
    /** @param {K} key */
    get(e22) {
      var s23 = this.#e, r24 = s23.get(e22);
      if (r24 === void 0)
        if (super.has(e22))
          r24 = this.#t(0), s23.set(e22, r24);
        else {
          Pf(this.#s);
          return;
        }
      return Pf(r24), super.get(e22);
    }
    /**
     * @param {K} key
     * @param {V} value
     * */
    getOrInsert(e22, s23) {
      return super.has(e22) || this.set(e22, s23), /** @type {V} */
      this.get(e22);
    }
    /**
     * @param {K} key
     * @param {(key: K) => V} callbackFn
     */
    getOrInsertComputed(e22, s23) {
      return super.has(e22) || this.set(e22, s23(e22)), /** @type {V} */
      this.get(e22);
    }
    /**
     * @param {K} key
     * @param {V} value
     * */
    set(e22, s23) {
      var r24 = this.#e, t24 = r24.get(e22), p25 = super.get(e22), v19 = super.set(e22, s23), n22 = this.#s;
      if (t24 === void 0)
        t24 = this.#t(0), r24.set(e22, t24), X(this.#r, super.size), oe(n22);
      else if (p25 !== s23) {
        oe(t24);
        var o32 = n22.reactions === null ? null : new Set(n22.reactions), l29 = o32 === null || !t24.reactions?.every(
          (c25) => (
            /** @type {NonNullable<typeof v_reactions>} */
            o32.has(c25)
          )
        );
        l29 && oe(n22);
      }
      return v19;
    }
    /** @param {K} key */
    delete(e22) {
      var s23 = this.#e, r24 = s23.get(e22), t24 = super.delete(e22);
      return r24 !== void 0 && (s23.delete(e22), X(r24, -1)), t24 && (X(this.#r, super.size), oe(this.#s)), t24;
    }
    clear() {
      if (super.size !== 0) {
        super.clear();
        var e22 = this.#e;
        X(this.#r, 0);
        for (var s23 of e22.values())
          X(s23, -1);
        oe(this.#s), e22.clear();
      }
    }
    #i() {
      Pf(this.#s);
      var e22 = this.#e;
      if (this.#r.v !== e22.size) {
        for (var s23 of super.keys())
          if (!e22.has(s23)) {
            var r24 = this.#t(0);
            e22.set(s23, r24);
          }
      }
      for ([, r24] of this.#e)
        Pf(r24);
    }
    keys() {
      return Pf(this.#s), super.keys();
    }
    values() {
      return this.#i(), super.values();
    }
    entries() {
      return this.#i(), super.entries();
    }
    [Symbol.iterator]() {
      return this.entries();
    }
    get size() {
      return Pf(this.#r), super.size;
    }
  };

  // node_modules/filepond/esm/elements/FilePondEntryList/components/EntryList/index-svelte.js
  var Ft = A10('<ul role="list" class="entry-list"></ul> <div class="implicit"> </div>', 1);
  function oe4(N13, g12) {
    C4(g12, true);
    const Q8 = we(() => g12.part), D16 = x8(), X4 = we(() => D16.locale), Y10 = we(() => D16.enableDrag), A20 = we(() => D16.updateEntryPlaceholderRect), Z7 = g11(), s23 = we(() => Z7.current), u23 = we(() => Pf(s23) ? Pf(s23).index : -1), E12 = we(() => Pf(s23) ? Pf(s23).id : null), F14 = we(() => Pf(s23) ? Pf(s23).outside : false), W7 = we(() => !!Pf(s23)), $14 = p16(), v19 = we(() => $14.current), C17 = we(() => Pf(v19) ? Pf(v19).id : null), b20 = we(() => Pf(v19) ? Pf(v19).remove : null);
    let q12 = ue(void 0);
    Fn(() => {
      if (!Pf(W7))
        return;
      const e22 = g12.entries[Pf(u23)];
      e22 && X(q12, e22.id);
    });
    function z12(e22) {
      return D16.retainedEntries.find(({ entry: i21 }) => i21.id === e22);
    }
    const I18 = b7(new M10());
    function tt2(e22, i21, n22) {
      I18.set(e22, { index: i21, rect: n22 });
    }
    let h22 = ue(void 0);
    Fn(() => {
      if (!Pf(W7)) {
        X(h22, void 0);
        return;
      }
      if (Pf(h22))
        return;
      const e22 = g12.entries[Pf(u23)];
      if (!e22)
        return;
      const { rect: i21 } = I18.get(e22.id) ?? {};
      i21 && X(h22, { ...i21 });
    });
    function et2(e22, i21, n22, c25) {
      const a25 = o22(
        e22.width > 0 ? n22.x / e22.width * (Pf(h22).width - i21.width) : 0,
        e22.height > 0 ? n22.y / e22.height * (e22.height - i21.height) : 0
      );
      return o22(c25.x + (e22.x - i21.x) + a25.x, c25.y + (e22.y - i21.y) + a25.y);
    }
    let S18 = null;
    const rt3 = we(() => {
      const e22 = g12.entries.find((y16, R12) => Pf(u23) === R12);
      if (!e22)
        return;
      const i21 = e22.id, n22 = !!z12(i21), c25 = Pf(s23)?.translation, a25 = i21 === Pf(E12), p25 = n22 && Pf(b20) && i21 === Pf(C17);
      let { rect: l29 } = I18.get(i21) ?? {};
      const m19 = l29 !== void 0, f17 = Pf(h22) !== void 0;
      let o32;
      return c25 && !a25 && m19 && f17 ? (o32 = et2(Pf(h22), l29, Pf(s23).offset, Pf(s23).translation), o32 = s14(o32, Pf(s23).parentTranslation), S18 = { ...o32 }) : p25 && S18 && (o32 = { ...S18 }), o32;
    }), w17 = /* @__PURE__ */ new WeakMap(), d24 = we(() => {
      let e22 = null;
      return { entries: g12.entries.map((n22, c25) => {
        const a25 = n22.id, p25 = c25 === Pf(u23), m19 = !!z12(a25) && Pf(b20) && a25 === Pf(C17), f17 = p25 && Pf(F14) || m19;
        let { rect: o32 } = I18.get(a25) ?? {};
        if (o32 && f17 && (e22 = n15(o32)), w17.has(n22))
          return w17.get(n22);
        const y16 = { id: a25, ariaId: `entry-${a25}`, entry: n22 };
        return w17.set(n22, y16), y16;
      }), detachedItemSize: e22 };
    });
    let x16 = ue(void 0);
    const nt = we(() => Pf(u23) > -1), G10 = we(() => Pf(x16) && Pf(nt) ? getComputedStyle(Pf(x16)) : void 0), it = we(() => !!Pf(G10)), ot2 = we(() => Pf(it) ? parseFloat(Pf(G10).getPropertyValue("gap")) : 0), H10 = `aria-drag-description-${g2()}`, at2 = we(() => Pf(d24).detachedItemSize ? `${Pf(d24).detachedItemSize?.height + (Pf(d24).entries.length > 1 ? Pf(ot2) : 0)}px` : null), st3 = we(() => Pf(d24).detachedItemSize ? `${Pf(d24).detachedItemSize?.width}px` : null), dt2 = we(() => Pf(d24).detachedItemSize ? `${Pf(d24).detachedItemSize?.height}px` : null);
    function ct2(e22, i21, n22) {
      if (e22 === Pf(E12)) {
        Pf(A20)(n22);
        return;
      }
      if (n22) {
        tt2(e22, i21, n22);
        return;
      }
      Pf(A20)();
    }
    var O12 = P5(), lt = h9(O12);
    {
      var mt2 = (e22) => {
        var i21 = Ft(), n22 = h9(i21);
        let c25;
        Te2(n22, 23, () => Pf(d24).entries, ({ id: l29, ariaId: m19, entry: f17 }) => l29, (l29, m19, f17) => {
          let o32 = () => Pf(m19).id, y16 = () => Pf(m19).ariaId, R12 = () => Pf(m19).entry;
          const P15 = we(() => Pf(f17) === Pf(u23)), U12 = we(() => !!z12(o32())), V5 = we(() => !!(Pf(U12) && Pf(b20) && o32() === Pf(C17))), gt = we(() => Pf(P15) && Pf(F14) || Pf(V5)), ft = we(() => Pf(q12) === o32()), ut2 = we(() => o32() === Pf(E12));
          var j16 = P5(), ht4 = h9(j16);
          l20(ht4, () => g12.children, () => ({
            id: o32(),
            index: Pf(f17),
            isPlaceholder: Pf(ut2),
            entry: R12(),
            ariaId: y16(),
            isDraggable: Pf(Y10),
            isDetached: Pf(gt),
            isRemoving: Pf(U12),
            isDragging: Pf(P15),
            isLastDraggedItem: Pf(ft),
            translation: Pf(P15) ? Pf(rt3) : Pf(V5) ? S18 : void 0,
            onmeasureitem: ct2
          })), $4(l29, j16);
        }), Y4(n22, (l29) => X(x16, l29), () => Pf(x16));
        var a25 = y6(n22, 2), p25 = S4(a25, true);
        gn(() => {
          I7(n22, "aria-describedby", H10), I7(n22, "part", Pf(Q8)), c25 = e8(n22, "", c25, {
            "--_detached-entry-spacing": Pf(at2),
            "--_detached-entry-width": Pf(st3),
            "--_detached-entry-height": Pf(dt2)
          }), I7(a25, "id", H10), K3(p25, Pf(X4).ariaDragDescription);
        }), $4(e22, i21);
      };
      p10(lt, (e22) => {
        Pf(d24).entries.length && e22(mt2);
      });
    }
    $4(N13, O12), O4();
  }

  // node_modules/filepond/esm/elements/attachments/resizable.js
  var o28 = e13();

  // node_modules/filepond/esm/elements/components/FilenameInput/index-svelte.js
  var ue3 = A10('<filename-input><!><span> </span> <div class="measure-island"><div class="measure" aria-hidden="true"> </div> <div class="measure" aria-hidden="true"> </div></div></filename-input>', 2);

  // node_modules/filepond/esm/templates/entry-list/index.js
  function Tt2() {
    return [
      {
        key: "entry-list",
        component: oe4,
        props: ({ entries: t24 }) => ({
          part: "entry-list",
          entries: t24
        }),
        item: {
          if: {
            test: ({ isPlaceholder: t24 }) => t24,
            then: {
              component: w12,
              props: ({ id: t24, index: e22, onmeasureitem: r24 }) => ({
                id: t24,
                index: e22,
                part: "entry-list-item-placeholder",
                onmeasureitem: r24
              })
            }
          },
          else: {
            key: "entry-list-item",
            component: Je,
            props: ({
              id: t24,
              index: e22,
              entry: r24,
              ariaId: n22,
              isDetached: o32,
              isRemoving: i21,
              isDraggable: a25,
              isDragging: T18,
              isLastDraggedItem: _13,
              translation: h22,
              onmeasureitem: k10
            }) => ({
              id: t24,
              index: e22,
              part: R2(r24) ? "entry-list-item data-transfer-item" : "entry-list-item file-item",
              class: "entry-list-item",
              entry: r24,
              isDetached: o32,
              isRemoving: i21,
              isDraggable: a25,
              isDragging: T18,
              isLastDraggedItem: _13,
              translation: h22,
              onmeasureitem: k10,
              ariaDescribedby: C10(
                `${n22}-status`,
                `${n22}-store-info`
              )
            }),
            children: z10()
          }
        }
      }
    ];
  }
  function z10() {
    return {
      key: "entry",
      component: bt3,
      props: ({ entry: t24, ariaId: e22 }) => ({
        legendId: `${e22}-name`,
        part: R2(t24) ? "entry entry-data-transfer" : "entry"
      }),
      data: ({ id: t24, ariaId: e22, entry: r24 } = b) => ({
        id: t24,
        ariaId: e22,
        entry: r24
      }),
      children: [
        Z6(),
        {
          if: {
            test: ({ entry: t24 }) => R2(t24),
            then: x12()
          },
          elseif: {
            test: ({ entry: t24 }) => M(t24),
            then: I14()
          }
        },
        w13(),
        Q6()
      ]
    };
  }
  function m16(t24, e22, { main: r24, sub: n22 }) {
    return {
      if: {
        test: ({ entry: o32 }) => v13(o32, e22),
        then: {
          key: t24,
          tag: "element-stack",
          attrs: {
            layout: "col"
          },
          children: [
            o3(r24) ? {
              key: `${t24}-main`,
              tag: "div",
              attrs: {
                class: "entry-info-main"
              },
              children: r24
            } : r24,
            {
              key: `${t24}-sub`,
              tag: "div",
              attrs: {
                class: "entry-info-sub"
              },
              children: n22
            }
          ]
        }
      }
    };
  }
  function I14() {
    return J5({
      key: "entry-info",
      props: {
        class: "entry-info",
        part: "entry-info",
        subtag: "element-stack",
        subattrs: {
          layout: "split"
        }
      },
      children: [W3(), q10()]
    });
  }
  function x12() {
    return J5({
      key: "data-transfer-info",
      // adds { processedFiles, totalFiles } values to dataset
      data: ({ entry: t24 } = b) => {
        const e22 = I13(t24, "LOAD_BUSY");
        return {
          processedFiles: e22?.values?.processed,
          totalFiles: e22?.values?.total
        };
      },
      props: {
        class: "entry-info",
        part: "entry-info data-transfer-info",
        subtag: "element-stack",
        subattrs: {
          layout: "col"
        }
      },
      children: [
        {
          key: "data-transfer-info-main",
          tag: "div",
          attrs: {
            class: "entry-info-main"
          },
          children: "loadDataTransferProgress"
        },
        {
          key: "data-transfer-info-sub",
          tag: "div",
          attrs: {
            class: "entry-info-sub"
          },
          children: "loadDataTransferInfo"
        }
      ]
    });
  }
  function Q6() {
    return {
      key: "entry-status",
      component: Qt,
      props: ({ ariaId: t24 }) => ({
        part: "entry-status",
        class: "entry-status",
        id: `${t24}-status`
      })
    };
  }
  function W3() {
    return {
      key: "file-info",
      tag: "element-stack",
      // adds { isWaiting, isFrozen } props to dataset
      data: (t24 = b) => {
        const { entry: e22 } = t24, r24 = v13(e22, [
          "LOAD_QUEUED",
          "LOAD_BUSY",
          "STORE_RESTORE_BUSY"
        ]), n22 = v13(e22, [
          "LOAD_ERROR",
          "STORE_RESTORE_ERROR"
        ]);
        return {
          // this is so entry is accessible in file info (for file rename purposes)
          entry: e22,
          name: e22.name,
          size: e22.size,
          isWaiting: r24,
          isFrozen: n22
        };
      },
      attrs: {
        layout: "col"
      },
      children: [
        {
          key: "file-info-main",
          component: ce2,
          props: ({ isWaiting: t24, isFrozen: e22 }) => ({
            class: "entry-info-main",
            part: "entry-info-main",
            isWaiting: t24,
            isFrozen: e22
          }),
          children: "{{name}}"
        },
        {
          key: "file-info-sub",
          component: ce2,
          // adds { size, sizeUnit } props to dataset and retains { isWaiting, isFrozen }
          data: ({ size: t24, isWaiting: e22, isFrozen: r24 } = b, { byteUnits: n22 } = b) => {
            if (!m(t24))
              return b;
            const o32 = i12(U6, [t24, { byteUnits: n22 }]), [i21, a25] = o32.split(" ");
            return {
              sizeNatural: i21,
              sizeUnit: `unit${a25}`,
              isWaiting: e22,
              isFrozen: r24
            };
          },
          props: ({ isWaiting: t24, isFrozen: e22 }) => ({
            class: "entry-info-sub",
            part: "entry-info-sub",
            isWaiting: t24,
            isFrozen: e22
          }),
          children: "{{sizeNatural}} {{sizeUnit}}"
        }
      ]
    };
  }
  var p20 = ({ ariaId: t24 }) => ({
    id: `${t24}-store-info`,
    class: "entry-info-main"
  });
  function q10() {
    return J5({
      key: "file-store-spring",
      props: {
        subtag: "element-stack",
        subattrs: {
          layout: "pile"
        }
      },
      transition: {
        fn: s18,
        duration: 150,
        easing: r17,
        when: ({ entry: t24 }) => v13(t24, [
          "STORE_QUEUED",
          "STORE_BUSY",
          "STORE_COMPLETE"
        ])
      },
      children: [
        m16("file-store-queued-info", ["STORE_QUEUED"], {
          main: {
            key: "file-store-queued-info-main",
            tag: "div",
            attrs: p20,
            children: "storeStorageQueued"
          },
          sub: "assistAbort"
        }),
        m16("file-store-busy-info", ["STORE_BUSY"], {
          sub: "assistAbort",
          main: {
            key: "file-store-busy-info-main",
            tag: "div",
            data: ({ entry: t24 } = b) => {
              const { progress: e22 } = I13(t24, "STORE_BUSY") ?? {};
              return {
                progress: e22
              };
            },
            spring: ({ progress: t24 }) => ({
              progress: {
                value: t24 === 1 / 0 ? 0 : t24,
                transform: (e22) => Math.round(e22 * 100)
              }
            }),
            attrs: p20,
            children: "storeStorageProgress"
          }
        }),
        m16("file-store-complete-info", ["STORE_COMPLETE"], {
          main: {
            key: "file-store-complete-info-main",
            tag: "div",
            attrs: p20,
            children: "storeStorageComplete"
          },
          sub: "assistUndo"
        })
      ]
    });
  }
  function Z6() {
    return {
      key: "entry-load-state",
      component: Ut2,
      props: ({ id: t24, ariaId: e22, entry: r24 }, { updateEntryState: n22, removeEntries: o32 }) => ({
        class: "entry-load-state",
        part: "entry-load-state",
        buttonPart: "entry-button",
        states: [
          {
            codes: ["LOAD_QUEUED", "LOAD_BUSY", "STORE_RESTORE_BUSY"],
            progress: true,
            button: Y8("button-load-abort", {
              title: "abort",
              icon: "remove",
              disabled: v13(r24, ["TRANSFORM_BUSY"]),
              onclick: () => {
                n22(t24, { abort: true });
              },
              ariaDescribedby: `${e22}-name`
            })
          },
          {
            codes: [
              // `null`: can still remove items without extensions, "dummy files"
              null,
              "LOAD_ERROR",
              "LOAD_COMPLETE",
              "STORE_RESTORE_COMPLETE",
              "STORE_RESTORE_ERROR"
            ],
            button: Y8("button-entry-remove", {
              icon: "remove",
              disabled: v13(r24, ["TRANSFORM_BUSY"]),
              onclick: () => {
                o32(t24);
              },
              ariaDescribedby: C10(
                `${e22}-name`,
                `${e22}-status`
              )
            })
          }
        ]
      })
    };
  }
  function w13() {
    return {
      key: "entry-store-state",
      component: Ut2,
      props: ({ id: t24, ariaId: e22, entry: r24 }, { updateEntryState: n22 }) => ({
        class: "entry-store-state",
        part: "entry-store-state",
        buttonPart: "entry-button",
        states: [
          {
            codes: [
              "STORE_READY",
              "STORE_ABORT",
              "STORE_ERROR",
              "STORE_RELEASE_COMPLETE",
              "STORE_RELEASE_ABORT"
            ],
            button: Y8("button-store-idle", {
              icon: "store",
              disabled: v13(r24, ["TRANSFORM_BUSY"]),
              styles: y12({
                intro: "translateY(0.125em)",
                idle: "translateY(0)",
                outro: "translateY(-0.125em)"
              }),
              onclick: () => {
                n22(t24, {
                  store: true
                });
              },
              ariaDescribedby: `${e22}-name`
            })
          },
          {
            codes: ["STORE_QUEUED", "STORE_BUSY"],
            progress: true,
            button: Y8("button-store-busy", {
              icon: "abort",
              disabled: v13(r24, ["TRANSFORM_BUSY"]),
              onclick: () => {
                n22(t24, {
                  abort: true
                });
              },
              ariaDescribedby: C10(
                `${e22}-name`,
                `${e22}-store-info`
              )
            })
          },
          {
            codes: ["STORE_RELEASE_BUSY"],
            progress: {
              direction: "reverse"
            },
            button: Y8("button-store-busy", {
              icon: "abort",
              disabled: v13(r24, ["TRANSFORM_BUSY"]),
              onclick: () => {
                n22(t24, {
                  abort: true
                });
              },
              ariaDescribedby: `${e22}-name`
            })
          },
          {
            codes: ["STORE_COMPLETE", "STORE_RESTORE_COMPLETE", "STORE_RELEASE_ABORT"],
            button: Y8("button-store-complete", {
              icon: "revert",
              styles: y12({
                intro: "rotateZ(45deg)",
                idle: "rotateZ(0)",
                outro: "rotaetZ(-45deg)"
              }),
              disabled: v13(r24, ["TRANSFORM_BUSY"]),
              onclick: () => {
                n22(t24, {
                  store: false
                });
              },
              ariaDescribedby: C10(
                `${e22}-name`,
                `${e22}-status`,
                `${e22}-store-info`
              )
            })
          }
        ]
      })
    };
  }
  function y12({ intro: t24, idle: e22, outro: r24 }) {
    const n22 = "--indicator-button-";
    return {
      [`${n22}intro`]: t24,
      [`${n22}idle`]: e22,
      [`${n22}outro`]: r24
    };
  }

  // node_modules/filepond/esm/templates/source-list/index.js
  function w14() {
    return [
      {
        tag: "ul",
        attrs: {
          role: "list",
          part: "source-list"
        },
        item: {
          tag: "li",
          attrs: {
            role: "listitem",
            part: "source-list-item"
          },
          children: {
            component: Gt,
            props: (s23, t24) => {
              let {
                disabled: a25,
                icon: m19,
                label: u23,
                title: c25,
                onclick: e22,
                command: i21,
                commandfor: n22,
                onopen: f17,
                onopened: d24,
                onclose: g12,
                onclosed: l29
              } = s23;
              const { dialog: o32 } = t24;
              return e22 || (i21 = i21 || "show-modal", n22 = n22 || o32, e22 = function(h22) {
                o32.ontransitionend = function(r24) {
                  if (r24.target === o32) {
                    if (u2() && !o32.open && r24.propertyName === "display") {
                      l29?.(t24);
                      return;
                    }
                    if (r24.propertyName === "opacity" && r24.pseudoElement === "" && o32.open) {
                      d24?.(t24);
                      return;
                    }
                  }
                }, o32.ontoggle = function() {
                  o32.open ? f17?.(t24) : (g12?.(t24), u2() || l29?.(t24));
                };
              }), {
                ...c21({
                  icon: m19,
                  label: u23,
                  title: c25
                }),
                disabled: a25,
                part: "source-button",
                command: i21,
                commandfor: n22,
                onclick: e22
              };
            }
          }
        }
      }
    ];
  }

  // node_modules/filepond/esm/utils/poly.js
  var a20 = y3() ? window.requestIdleCallback || function(e22) {
    setTimeout(e22, 0);
  } : t7;

  // node_modules/filepond/esm/utils/window.js
  function o29() {
    return new Promise((e22) => {
      a20(e22);
    });
  }

  // node_modules/filepond/esm/common/readEntriesFromDataTransfer.js
  async function G6(e22, n22) {
    const { onprogress: o32 = t7, signal: i21 } = n22 ?? {}, { items: s23 } = e22 ?? {};
    if (!s23)
      return [];
    let t24 = 0, r24 = 0;
    const a25 = u19(s23), m19 = await p21(a25, n22);
    if (i21?.aborted)
      throw i21.reason;
    return a5(m19, (c25) => {
      F(c25) && t24++;
    }), o32({ loaded: r24, total: t24 }), await h5(
      m19,
      async (c25) => {
        if (F(c25)) {
          if (i21?.aborted)
            throw i21.reason;
          const F14 = await c25();
          return r24++, o32({ loaded: r24, total: t24 }), F14;
        }
        return c25;
      },
      "entries"
    );
  }
  async function p21(e22, n22) {
    const { signal: o32, ignoredEntryPatterns: i21 = f } = n22 ?? {};
    let s23 = [];
    for (const t24 of e22) {
      if (!t24)
        continue;
      if (o32?.aborted)
        throw o32.reason;
      let r24;
      if (H(t24) && !b3(t24.name, i21))
        r24 = {
          name: t24.name,
          path: t24.fullPath,
          entries: await p21(
            await D12(t24, { ignoredEntryPatterns: i21 }),
            n22
          )
        };
      else if (I(t24))
        r24 = async () => {
          const a25 = await I15(t24);
          return a25.path = t24.fullPath, a25;
        };
      else
        continue;
      s23.push(r24);
    }
    return s23;
  }
  function u19(e22) {
    return Array.from(e22).map(R10);
  }
  function b16(e22) {
    return Array.from(e22).map(k6);
  }
  function R10(e22) {
    return e22.webkitGetAsEntry();
  }
  function k6(e22) {
    return e22.getAsFile();
  }
  async function D12(e22, n22) {
    const { ignoredEntryPatterns: o32 = f } = n22, i21 = e22.createReader(), s23 = [];
    for (; ; ) {
      const t24 = await new Promise((r24, a25) => {
        i21.readEntries(r24, a25);
      });
      if (!t24.length)
        break;
      for (const r24 of t24)
        b3(r24.name, o32) || s23.push(r24);
    }
    return s23;
  }
  async function I15(e22) {
    return await o29(), w15(e22);
  }
  async function w15(e22) {
    return new Promise((n22) => e22.file(n22));
  }
  function L8(e22) {
    const n22 = u19(e22.items);
    return n22.some(H) || n22.length > 10;
  }
  async function W4(e22, n22) {
    const { ignoredEntryPatterns: o32 = f } = n22 || {};
    let i21 = u19(e22.items);
    if (y(i21).length === 0)
      return b16(e22.items);
    const s23 = [], t24 = [];
    for (const r24 of i21)
      if (I(r24)) {
        if (b3(r24.name, o32))
          continue;
        t24.push(w15(r24));
      }
    return s23.push(...await Promise.all(t24)), s23;
  }

  // node_modules/filepond/esm/common/perceivedPerformanceProxy.js
  function v14(P15, n22, u23) {
    return new Promise((b20, d24) => {
      let i21, r24 = e12(u23.minDuration, u23.maxDuration);
      const a25 = Date.now(), m19 = true, l29 = 1;
      let c25 = 0;
      const s23 = () => {
        clearTimeout(i21), d24(n22.reason);
      };
      if (n22.aborted) {
        s23();
        return;
      }
      n22.addEventListener("abort", s23, { once: true }), P15({ lengthComputable: m19, loaded: c25, total: l29 });
      const e22 = () => {
        if (n22.aborted) {
          s23();
          return;
        }
        const t24 = Date.now() - a25;
        let o32 = e12(u23.minStep, u23.maxStep);
        if (t24 + o32 > r24 && (o32 = t24 + o32 - r24), c25 = t24 / r24 * l29, P15({
          lengthComputable: m19,
          loaded: Math.min(c25, l29),
          total: l29
        }), c25 >= l29)
          return n22.removeEventListener("abort", s23), b20();
        i21 = setTimeout(e22, o32);
      };
      e22();
    });
  }
  function h17(P15, n22) {
    return async function(u23, {
      onprogress: b20,
      signal: d24
    }) {
      const i21 = new AbortController();
      let r24, a25;
      function m19() {
        if (!a25 || !r24)
          return;
        const e22 = r24.loaded / r24.total, t24 = a25.loaded / a25.total;
        if (e22 < t24)
          return b20({ ...r24, lengthComputable: true });
        b20(a25);
      }
      const l29 = v14(
        (e22) => {
          const t24 = n22?.total || a25?.total || 100;
          r24 = {
            lengthComputable: true,
            loaded: Math.round(e22.loaded * t24),
            total: t24
          }, m19();
        },
        // if we abort we abort simulation as well
        i21.signal,
        n22
      ), c25 = () => {
        i21.abort(d24.reason);
      };
      d24.aborted ? c25() : d24.addEventListener("abort", c25, { once: true });
      const s23 = P15(u23, {
        onprogress: (e22) => {
          a25 = e22, m19();
        },
        signal: d24
      });
      return new Promise((e22, t24) => {
        Promise.all([s23, l29]).then((o32) => {
          e22(o32[0]);
        }).catch((o32) => {
          i21.abort(o32), t24(o32);
        }).finally(() => {
          d24.removeEventListener("abort", c25);
        });
      });
    };
  }

  // node_modules/filepond/esm/extensions/data-transfer-loader.js
  var J6 = z8({
    name: "DataTransferLoader",
    type: "loader",
    props: {
      actionLoad: "load",
      actionAbort: "abort",
      mode: "flatten",
      ignoredEntryPatterns: f
    },
    factory: (u23, l29) => {
      const { props: p25, didSetProps: E12 } = u23, {
        on: T18,
        removeEntries: D16,
        replaceEntry: h22,
        pushTask: S18,
        abortTasks: g12,
        setEntryExtensionStatus: s23,
        getEntryExtensionStatus: b20
      } = l29;
      let e22 = null;
      E12(({ perceivedPerformance: r24 }) => {
        r24 === true ? e22 = {
          minDuration: 500,
          maxDuration: 750,
          minStep: 50,
          maxStep: 150
        } : r24 ? e22 = r24 : e22 = null;
      });
      async function A20(r24, { signal: d24 }) {
        const { mode: f17, ignoredEntryPatterns: a25 } = p25;
        r24 = s23(r24, {
          type: e16.System,
          code: "LOAD_BUSY",
          progress: 1 / 0
        });
        let i21;
        try {
          if (L8(r24.src)) {
            const o32 = e22 && !document.hidden, m19 = function(t24, n22) {
              return G6(t24, {
                ...n22,
                ignoredEntryPatterns: a25
              });
            }, x16 = await (o32 ? h17(m19, {
              ...e22
            }) : m19)(r24.src, {
              signal: d24,
              onprogress: ({ loaded: t24, total: n22 }) => {
                r24 = s23(r24, {
                  type: e16.System,
                  code: "LOAD_BUSY",
                  progress: t24 / n22,
                  values: {
                    processed: t24,
                    total: n22
                  }
                });
              }
            });
            f17 === "flatten" && (i21 = u5(x16, "entries").filter((t24) => !C(t24)).map((t24) => ({
              src: t24,
              origin: r24.origin,
              containerId: r24.id
            })));
          } else
            i21 = (await W4(r24.src, {
              ignoredEntryPatterns: a25
            })).map((o32) => ({
              src: o32,
              origin: r24.origin,
              containerId: r24.id
            }));
        } catch (o32) {
          if (t(d24, o32)) {
            D16(r24);
            return;
          }
          throw s23(r24, {
            type: e16.Error,
            code: "LOAD_ERROR",
            values: { error: o32 }
          }), o32;
        }
        r24 = s23(r24, {
          type: e16.Success,
          code: "LOAD_COMPLETE"
        }), h22(r24, i21);
      }
      function L12(r24) {
        if (b20(r24)?.type === "error" || !M(r24) || !l3(r24.src))
          return;
        const { actionAbort: a25 } = p25;
        if (r24.state[a25]) {
          g12(r24.id);
          return;
        }
        S18(r24.id, A20);
      }
      const P15 = T18("updateEntry", L12);
      return {
        destroy: () => {
          P15();
        }
      };
    }
  });

  // node_modules/filepond/esm/extensions/common/createValidatorExtension.js
  function $10(y16) {
    const { name: I18, props: A20, factory: m19 } = y16;
    return z8({
      name: I18,
      type: "validator",
      props: A20,
      factory: (d24, u23) => {
        const { didSetProps: h22, props: c25 } = d24, {
          getEntries: L12,
          on: p25,
          pushTask: i21,
          abortTask: D16,
          setEntryExtensionStatus: s23,
          setEntryExtensionState: l29,
          getEntryExtensionState: r24
        } = u23, {
          // by default can only validate a blob/file
          canValidateEntry: O12 = (t24) => M(t24) && c2(t24.file),
          // by default all validate entry returns "all is well" state
          validateEntry: T18 = () => null
        } = m19(d24, u23);
        h22(() => {
          S18();
        });
        function S18() {
          for (const t24 of L12())
            f17(t24);
        }
        function f17(t24) {
          const { canValidate: a25 } = r24(t24);
          a25 !== null && l29(t24, {
            // null means it's undetermined if we can validate, need to retest
            canValidate: null,
            // null means it's undetermined if we should validate, need to retest
            shouldValidate: null,
            // reset status
            status: {
              type: e16.System,
              code: "VALIDATION_LIMBO",
              values: null,
              meta: null
            }
          });
        }
        async function N13(t24) {
          t24 = s23(t24, {
            type: e16.System,
            code: "VALIDATION_BUSY",
            progress: 1 / 0
          });
          let a25;
          try {
            a25 = await T18(t24);
          } catch (o32) {
            throw s23(t24, {
              type: e16.Error,
              code: "VALIDATION_ERROR",
              values: { error: o32 }
            }), o32;
          }
          let e22 = "unknown";
          if (M(t24) && a2(t24.file) && (e22 = `fileMainType${f2(t24.file.type.split("/").shift() ?? "")}`), s23(
            t24,
            a25 ? {
              type: e16.Error,
              code: "VALIDATION_INVALID",
              subcode: a25.code,
              values: {
                ...a25.values,
                fileMainType: e22
              }
            } : {
              type: e16.System,
              code: "VALIDATION_COMPLETE"
            }
          ), a25)
            return false;
        }
        async function v19(t24) {
          const { shouldValidate: a25 } = c25;
          if (!a25)
            return;
          const e22 = await a25(t24);
          l29(t24, {
            shouldValidate: e22,
            // have determined if we should validate, switch to idle
            status: {
              type: e16.System,
              code: "VALIDATION_IDLE"
            }
          });
        }
        async function E12(t24) {
          let a25;
          try {
            a25 = await O12(t24);
          } catch (e22) {
            throw s23(t24, {
              type: e16.Error,
              code: "VALIDATION_ERROR",
              values: { error: e22 }
            }), e22;
          }
          l29(t24, {
            canValidate: a25,
            // have determined if we can validate, switch to idle
            status: {
              type: e16.System,
              code: "VALIDATION_IDLE"
            }
          });
        }
        function _13(t24) {
          const { canValidate: a25 } = r24(t24);
          a25 !== null && (D16(t24.id, E12), f17(t24));
        }
        function x16(t24) {
          const { canValidate: a25, shouldValidate: e22, status: o32 } = r24(t24), k10 = o32?.code === "VALIDATION_COMPLETE";
          if (!(o32?.type === "error" || k10 || a25 === false || e22 === false)) {
            if (a25 === null) {
              i21(t24.id, E12);
              return;
            }
            if (c25.shouldValidate && e22 === null) {
              i21(t24.id, v19);
              return;
            }
            a25 === true && i21(t24.id, N13);
          }
        }
        const F14 = p25("updateEntryData", _13), R12 = p25("updateEntry", x16);
        return {
          destroy() {
            R12(), F14();
          }
        };
      }
    });
  }

  // node_modules/filepond/esm/extensions/file-extension-validator.js
  var N8 = $10({
    name: "FileExtensionValidator",
    props: {
      accept: [],
      format: (o32, n22) => y(o32.map((e22) => n22(e22))).join(
        ", "
      ),
      formatExtension: (o32) => o32.substring(1).toUpperCase()
    },
    factory: ({ props: o32, didSetProps: n22 }) => {
      let e22 = [];
      function l29(t24) {
        return t24.map((i21) => i21.trim()).filter((i21) => i21.startsWith(".")).map((i21) => i21.toLowerCase());
      }
      return n22(({ accept: t24 }) => {
        e22 = l29(o3(t24) ? t24.split(",") : t24);
      }), {
        validateEntry: (t24) => {
          const { format: i21, formatExtension: m19 } = o32;
          if (!M(t24) || !a2(t24.file))
            return null;
          const { name: r24 } = t24.file;
          if (r24 === void 0)
            return {
              code: "VALIDATION_FILE_NAME_MISSING"
            };
          const f17 = S13(r24)?.toLowerCase();
          return e22.some((c25) => c25 === f17) ? null : {
            code: "VALIDATION_FILE_EXTENSION_MISMATCH",
            values: {
              accept: i21(e22, m19),
              count: e22.length
            }
          };
        },
        canValidateEntry: (t24) => !M(t24) || !a2(t24.file) ? false : !!(c2(t24.file) && t24.file?.name) && e22.length > 0
      };
    }
  });

  // node_modules/filepond/esm/extensions/file-mime-type-validator.js
  var I16 = $10({
    name: "FileMimeTypeValidator",
    props: {
      accept: [],
      format: (o32, l29) => y(
        o32.map((r24) => {
          const [n22, i21] = r24.split("/");
          return i21 === "*" ? `fileMainType${f2(n22)}` : l29(r24, n22, i21);
        })
      ).join(", "),
      formatMimeType: (o32, l29, r24) => r24.toUpperCase()
    },
    factory: ({ props: o32, didSetProps: l29 }) => {
      let r24 = [], n22 = [], i21 = [];
      l29(({ accept: e22 }) => {
        r24 = (o3(e22) ? e22.split(",") : e22).map(
          (t24) => o3(t24) ? t24.trim().toLowerCase() : t24
        ).filter((t24) => o3(t24) ? t24.length === 0 ? false : !t24.startsWith(".") : true), n22 = r24.filter(o3), i21 = r24.map((t24) => o3(t24) ? p25(t24) : t24);
      });
      function p25(e22) {
        if (e22.includes("*")) {
          const t24 = e22.split("*")[0];
          return new RegExp("^" + h4(t24), "i");
        }
        return new RegExp("^" + h4(e22) + "$", "i");
      }
      return {
        validateEntry: (e22) => {
          const { format: t24, formatMimeType: f17 } = o32, { type: u23 } = e22.file;
          return i21.some(
            (c25) => c25.test(u23.toLowerCase())
          ) ? null : {
            code: "VALIDATION_FILE_MIME_TYPE_MISMATCH",
            values: {
              accept: t24(n22, f17),
              count: r24.length
            }
          };
        },
        canValidateEntry: (e22) => !M(e22) || !c2(e22.file) || i21.length === 0 ? false : !!e22.file.type
      };
    }
  });

  // node_modules/filepond/esm/extensions/entry-list-view.js
  var w16 = z8({
    name: "EntryListView",
    type: "view",
    props: {
      // set default props, we need to do this because extension manager uses it to determine if it can propagate props to this extension
      ...o25.reduce((n22, r24) => (n22[r24] = void 0, n22), {}),
      // element reference
      element: void 0,
      // this toggles drop on the element
      preventAddEntries: void 0
    },
    factory: (n22, r24) => {
      const { didSetProps: c25 } = n22, {
        on: s23,
        getEntries: d24,
        setEntries: l29,
        pushTask: u23,
        abortTask: y16,
        insertEntries: p25,
        removeEntries: b20,
        updateEntry: m19,
        setExtensionState: k10,
        getEntryExtensionState: v19,
        setEntryExtensionState: S18
      } = r24;
      let t24, o32;
      c25(
        ({
          element: e22,
          preventAddEntries: L12,
          ...a25
        }) => {
          if (!e22)
            return;
          t24 = e22;
          const { drop: E12 } = a25;
          Object.assign(t24, {
            ...a25,
            drop: E12 && !L12
          }), i21(), o32?.(), o32 = O9(t24, "connected", () => {
            i21();
          }), k10({
            source: E12 ? {
              type: "drop"
            } : void 0
          });
        }
      );
      function i21() {
        t24.setSetEntriesCallback(l29), t24.setInsertEntriesCallback(p25), t24.setRemoveEntriesCallback(b20), t24.setUpdateEntryCallback(m19), t24.setSetEntryExtensionStateCallback(S18), t24.setGetEntryExtensionStateCallback(v19), t24.setPushTaskCallback(u23), t24.setAbortTaskCallback(y16), t24.onSetEntries(d24());
      }
      function C17(e22) {
        t24?.onRemoveEntry(e22);
      }
      function f17(e22) {
        t24?.onInsertEntry(e22);
      }
      function x16(e22) {
        t24?.onSetEntries(e22);
      }
      const h22 = s23("insertEntry", f17), R12 = s23("removeEntry", C17), T18 = s23("updateEntries", x16);
      return {
        destroy() {
          o32?.(), T18?.(), h22?.(), R12?.();
        }
      };
    }
  });

  // node_modules/filepond/esm/extensions/source-list-view.js
  var v15 = z8({
    name: "SourceListView",
    type: "view",
    props: {
      // set default props, we need to do this because extension manager uses it to determine if it can propagate props to this extension
      ...p18.reduce((e22, o32) => (e22[o32] = void 0, e22), {}),
      // what element the extension will set the dynamic source list to
      element: void 0,
      // we don't prevent entries by default
      preventAddEntries: void 0,
      // filters the sources, this is used to hide the browse button when no other sources are present
      filterSources: (e22) => e22.length === 1 && e22[0].type === "browse" ? [] : e22
    },
    factory: ({ props: e22, didSetProps: o32 }, { on: d24 }) => {
      let c25, r24, i21;
      o32(
        ({
          element: n22,
          preventAddEntries: s23,
          ...t24
        }) => {
          n22 && (r24 = n22, Object.assign(r24, {
            ...t24,
            disabled: s23
          }), u23(), i21?.(), i21 = O9(r24, "connected", () => {
            u23();
          }));
        }
      );
      function u23() {
        const { filterSources: n22 } = e22;
        r24.sources = n22(c25 || []);
      }
      function a25(n22) {
        const { filterSources: s23 } = e22;
        c25 = Object.values(n22).filter(
          (t24) => t24?.source && (t24?.source.icon || t24?.source.label)
        ).map((t24) => t24?.source), r24 && (r24.sources = s23(c25));
      }
      const l29 = d24("updateExtensionState", a25);
      return {
        destroy() {
          i21?.(), l29?.();
        }
      };
    }
  });

  // node_modules/filepond/esm/extensions/source-description-view.js
  var h18 = z8({
    name: "SourceDescriptionView",
    type: "view",
    props: {
      // uses the locale object for translations
      locale: void 0,
      // maxFiles is used to determine plurality in the label
      maxFiles: void 0,
      // allowed keys, we can extend this list if we want to build more complex labels, this filters out for example the "paste" action
      allowedSourceActions: ["browse", "drop", "select"],
      // prevent adding entries
      preventAddEntries: void 0
    },
    factory: ({ props: l29, didSetProps: a25 }, { on: p25 }) => {
      let r24, n22 = [], o32;
      a25(({ element: e22 }) => {
        e22 && (r24 = k5(e22), i21());
      });
      function u23(e22) {
        return `description${e22.sort().map(f2).join("")}`;
      }
      function i21() {
        const { locale: e22, maxFiles: t24, allowedSourceActions: f17, preventAddEntries: b20 } = l29;
        if (!r24 || !n22.length)
          return;
        const s23 = u23(
          n22.filter((y16) => f17.includes(y16))
        ), w17 = {
          maxFilesUnit: "unitFiles",
          maxFiles: t24
        }, c25 = (e22 ? l15(
          e22[s23],
          w17,
          e22
        ) || "" : s23).replaceAll(
          "[",
          `<button type="button" data-browse${b20 ? " disabled" : ""}>`
        ).replaceAll("]", "</button>");
        o32 !== c25 && (o32 = c25, r24.innerHTML = o32);
      }
      function d24(e22) {
        n22 = Array.from(
          new Set(
            Object.values(e22).filter(
              (t24) => t24?.source && o3(t24?.source?.type)
            ).map((t24) => t24?.source?.type)
          )
        ), r24 && i21();
      }
      const m19 = p25("updateExtensionState", d24);
      return {
        destroy() {
          m19?.();
        }
      };
    }
  });

  // node_modules/filepond/esm/elements/FilePondDefault/createFilePondExtensionSet.js
  var p22 = [
    "source",
    "loader",
    "validator",
    "transform",
    "resource",
    "view",
    "store"
  ];
  function h19(t24) {
    return p22.includes(t24);
  }
  var x13 = p22.map((t24) => ({ type: t24 }));
  var [
    A18,
    D13,
    N9,
    P12,
    $11,
    j12,
    k7
  ] = x13;
  function S16(t24) {
    return u(t24) ? t24[0] : h2(t24) && h3(t24, "insert") ? t24.insert : t24;
  }
  function a21(t24) {
    return S16(t24).name;
  }
  function u20(t24) {
    return S16(t24).type;
  }
  function B10(t24) {
    if (!h2(t24))
      return;
    const { insert: r24, options: e22, ...f17 } = t24;
    return f17;
  }
  function X3(t24 = []) {
    let r24 = [
      L6,
      A18,
      J6,
      D13,
      N8,
      I16,
      N9,
      P12,
      $11,
      j12,
      w16,
      v15,
      h18,
      k7,
      q8
    ];
    for (const e22 of t24) {
      let f17 = a21(e22), m19 = u20(e22), i21 = r24.findIndex((o32) => a21(o32) === f17);
      if (i21 > -1) {
        r24[i21] = e22;
        continue;
      }
      let n22, d24 = 1, s23 = B10(e22), l29 = false;
      if (s23 ? (l29 = !!s23.before, d24 = l29 ? 0 : 1, n22 = s23.before || s23.after) : n22 = m19, i21 = s23 && !h19(n22) ? r24.findIndex((o32) => a21(o32) === n22) : l29 ? r24.findIndex((o32) => u20(o32) === n22) : r24.findLastIndex(
        (o32) => u20(o32) === n22
      ), i21 === -1) {
        n17(`No valid insertion index found for extension "${f17}" with type "${m19}"`);
        continue;
      }
      const y16 = h2(e22) ? (
        //  @ts-ignore
        [e22.insert, e22.options]
      ) : e22;
      r24 = h(r24, i21 + d24, y16);
    }
    return r24.filter(
      (e22) => !x13.includes(
        e22
      )
    );
  }

  // node_modules/filepond/esm/elements/FilePondDefault/index.js
  var u21;
  function b17(s23, t24 = /* @__PURE__ */ new Set([])) {
    return (e22) => {
      if (!e22 || t24.has(e22))
        return;
      const r24 = Array.from(t24.add(e22)).join(",");
      s23.setAttribute("exportparts", r24.replace(/ /g, ","));
    };
  }
  var N10 = [
    // macOS hidden files
    /^\.(DS_Store|Trashes|Spotlight)/,
    /^__MACOSX/,
    // Windows hidden files
    /^(desktop\.ini|Thumbs\.db)$/,
    // basic files and folders in project dirs
    /^\.(git|env|idea|vscode)/
  ];
  var j13 = class extends ht {
    // Child components
    #t = {};
    /** Holds reference to attribution link element */
    #e;
    /** Holds references to event subscriptions so we can more easily unsub */
    #n = [];
    /** Stores the current animation mode */
    #r = "auto";
    /** Stores the current nodrop state */
    #i = false;
    /** Stores the current attribution state */
    #s = false;
    /** Calls a function for each component */
    #o(t24) {
      Object.values(this.#t).forEach(t24);
    }
    /** Wraps `createFilePondExtensionSet` so we always set the default extension set */
    set extensions(t24) {
      super.extensions = X3(t24);
    }
    /** Automatically passes value to child elements, for usage see `FilePondSvelteComponentElement` */
    set springOptions(t24) {
      this.#o((e22) => e22.springOptions = t24);
    }
    /** Returns the current animation mode */
    get reducedMotionPreference() {
      return this.#r;
    }
    /** Setting to toggle motion, automatically passes `reducedMotionPreference` setting to child elements, for usage see `FilePondSvelteComponentElement` */
    set reducedMotionPreference(t24) {
      ["", "on", "off", "auto"].includes(t24) && (this.#r = t24 === "" ? "on" : t24, this.#c());
    }
    #c() {
      this.isConnected && (this.isConnected && this.getAttribute("reduced-motion") !== this.#r && G3(
        this,
        "reduced-motion",
        this.#r === "auto" ? void 0 : this.#r
      ), this.#o(
        (t24) => t24.reducedMotionPreference = this.#r
      ));
    }
    /** Set to `true` to remove drop area */
    set noDrop(t24) {
      O(t24) && (this.#i = t24, this.#a());
    }
    /** Returns current nodrop state */
    get noDrop() {
      return this.#i;
    }
    #a() {
      this.isConnected && (J4(this, "nodrop", this.#i), this.#i ? this.#t.dropIndicator.remove() : this.#t.frame.after(this.#t.dropIndicator), Object.assign(this, {
        EntryListView: {
          drop: !this.#i
        }
      }));
    }
    /**
        A programmatic way to toggle the attribution link on/off.
    
        When set to `true` this property automatically adds the `noattribution` attribute to the `<file-pond>` element.
    
        ```js
        const element = document.querySelector('file-pond');
        element.noAttribution = true;
        ```
        */
    set noAttribution(t24) {
      O(t24) && (this.#s = t24, this.#d());
    }
    /** Returns current noattribution state */
    get noAttribution() {
      return this.#s;
    }
    #d() {
      this.isConnected && (J4(this, "noattribution", this.noAttribution), this.#s ? this.#e.remove() : this._root.append(this.#e));
    }
    /** Sets the locale on parent */
    set locale(t24) {
      super.locale = t24, this.#o((e22) => e22.locale = t24);
    }
    static get observedAttributes() {
      return [...super.observedAttributes, "reduced-motion", "noattribution", "nodrop"];
    }
    attributeChangedCallback(t24, e22, r24) {
      if (t24 === "noattribution") {
        this.noAttribution = o3(r24);
        return;
      }
      if (t24 === "nodrop") {
        this.noDrop = o3(r24);
        return;
      }
      if (t24 === "nobrowse" && o3(r24)) {
        this.noDrop = o3(r24), super.attributeChangedCallback(t24, e22, r24);
        return;
      }
      t24 === "reduced-motion" && (this.reducedMotionPreference = r24), super.attributeChangedCallback(t24, e22, r24);
    }
    constructor() {
      super({
        styles: [r16]
      });
      const t24 = z6("file-pond-entry-list", {
        part: "entry-list-element"
      }), e22 = z6("file-pond-source-list", {
        part: "source-list-element"
      }), r24 = z6("file-pond-source-description", {
        part: "source-description-element"
      }), a25 = z6("file-pond-frame", {
        part: "frame-element"
      }), h22 = z6("file-pond-drop-indicator", {
        part: "drop-indicator-element"
      });
      this.#t = {
        entryList: t24,
        sourceList: e22,
        frame: a25,
        dropIndicator: h22,
        sourceDescription: r24
      };
      const i21 = b17(
        t24,
        /* @__PURE__ */ new Set(["dragging", "virtualized", "selected", "checked"])
      ), o32 = b17(
        e22,
        /* @__PURE__ */ new Set([
          "dialog",
          "dialog-header",
          "dialog-title",
          "dialog-form",
          "dialog-content",
          "dialog-footer"
        ])
      ), y16 = u21?.EntryListView?.template || Tt2();
      Object.assign(this, {
        // add items view
        extensions: this.extensions,
        // default spring values
        springOptions: u17(),
        // default animation state
        reducedMotionPreference: "auto",
        // ignored file entry patterns
        ignoredEntryPatterns: N10,
        // show progress indicator for data transfers
        DataTransferLoader: {
          perceivedPerformance: true
        },
        // renders the description label
        SourceDescriptionView: {
          element: this.#t.sourceDescription
        },
        // set up source list view extension
        SourceListView: {
          element: this.#t.sourceList,
          // the nodes to render
          template: w14(),
          // assets to use
          assets: r15,
          // sync source entry list parts
          beforeRenderNode(n22) {
            return o32(n22.props?.part || n22.attrs?.part), n22;
          }
        },
        // set up entry list view extension
        EntryListView: {
          // the element that the item list will be appended to
          element: this.#t.entryList,
          // the root element to use for dragging and dropping components, defaults to the list itself
          dropRoot: this.#t.frame,
          // assets to use
          assets: r15,
          // the nodes to render
          template: y16,
          // called before rendering a node, allows dynamically modifying a node or adding nodes
          beforeRenderNode(n22) {
            return i21(n22.props?.part || n22.attrs?.part), n22;
          },
          // entry animation
          entryAnimationProps: b14(),
          entryAnimationOriginMap: O10()
        }
      }), this.#e = V2({
        caption: "Powered by FilePond"
      }), Object.assign(this, u21);
    }
    connectedCallback() {
      super.connectedCallback();
      const { entryList: t24, sourceList: e22, sourceDescription: r24, frame: a25, dropIndicator: h22 } = this.#t;
      this._root.prepend(a25, r24), this._root.append(e22, t24), this.#a(), this.#d(), this.#c(), this.#n.push(
        // did compute target rect
        O9(a25, "rectcompute", (i21) => {
          const o32 = i21.detail;
          this._root.dataset.rect = "", B8(this, "rectcompute", { detail: o32 });
        }),
        // did update visual rect
        O9(a25, "rectchange", (i21) => {
          const o32 = i21.detail;
          this._root.style.setProperty("--width", o32.width), this._root.style.setProperty("--height", o32.height), B8(this, "rectchange", { detail: o32 });
        }),
        // link up placeholder position with drop indicator
        O9(t24, "placeholderchange", (i21) => {
          h22.indicatorRect = i21.detail;
        }),
        // these two listeners toggle the dragging attribute to the file-pond element, we do this so we can move the file-pond element that is being interacted with to the front, so the dragged item also renders on top. Additionally they prevent interaction with slot content and attribution link while dragging
        O9(t24, "entrydragstart", () => {
          J4(this, "dragging", true), this._slot.inert = true, this.#e.inert = true;
        }),
        O9(t24, "entrydragend", () => {
          J4(this, "dragging", false), this._slot.inert = false, this.#e.inert = false;
        })
      );
    }
    /** Called each time the element is removed from the document. */
    disconnectedCallback() {
      super.disconnectedCallback(), this.#o((t24) => t24.remove()), this.#e.remove(), this.#n.forEach((t24) => t24()), this.#n = [];
    }
  };
  function V2(s23) {
    const { caption: t24 = "" } = s23 || {};
    return z6("a", {
      textContent: t24,
      href: "https://filepond.com",
      target: "_tab",
      rel: "noopener noreferrer nofollow",
      part: "attribution-link",
      // don't want to interfere with keyboard navigation
      tabindex: "-1",
      // don't want to annoy assistive tech with this attribution link
      "aria-hidden": "true"
    });
  }
  function U10(s23) {
    if (!y3())
      return [];
    const t24 = "file-pond";
    return u21 = s23, T12(t24) || (Y6({
      [`${t24}-source-list`]: P10,
      [`${t24}-entry-list`]: E10,
      [`${t24}-frame`]: C14,
      [`${t24}-drop-indicator`]: m14
    }), F10(t24, j13)), Array.from(document.querySelectorAll(t24));
  }

  // node_modules/filepond/esm/extensions/common/createStoreExtension.js
  function mt(g12) {
    const { name: S18, props: k10, factory: Y10 } = g12;
    return z8({
      name: S18,
      type: "store",
      props: {
        perceivedPerformance: null,
        parallel: 4,
        actionStore: "store",
        actionLoad: "load",
        actionAbort: "abort",
        valueKey: "value",
        ...k10
      },
      factory: (b20, I18) => {
        const { props: i21, didSetProps: N13 } = b20, {
          on: m19,
          setExtensionStatus: B14,
          updateEntry: E12,
          removeEntries: D16,
          pushTask: d24,
          abortTask: F14,
          getEntryExtensionState: C17,
          getEntryExtensionStatus: L12,
          setEntryExtensionStatus: l29,
          createProgressHandler: U12
        } = I18;
        let p25 = null;
        N13(({ perceivedPerformance: t24 }) => {
          t24 === true ? p25 = {
            minDuration: 1e3,
            maxDuration: 1500,
            minStep: 50,
            maxStep: 250
          } : t24 ? p25 = t24 : p25 = null;
        });
        const { restoreEntry: O12, storeEntry: K8, releaseEntry: y16 } = Y10(b20, I18) ?? {};
        async function w17(t24, { signal: o32 }) {
          t24 = l29(t24, {
            type: e16.System,
            code: "STORE_BUSY",
            progress: 1 / 0
          });
          try {
            const s23 = p25 && !document.hidden ? h17(K8, {
              ...p25,
              total: t24.size
            }) : K8, { valueKey: a25 } = i21, u23 = await s23(t24, {
              onprogress: U12(t24, { code: "STORE_BUSY" }),
              signal: o32
            });
            b2(u23) || E12(t24, {
              state: {
                [a25]: u23
              },
              extensionState: {
                [S18]: {
                  status: {
                    type: e16.Success,
                    code: "STORE_COMPLETE"
                  }
                }
              }
            });
          } catch (e22) {
            if (t(o32, e22)) {
              const { actionStore: s23, actionAbort: a25, valueKey: u23 } = i21;
              E12(t24, {
                state: {
                  // don't abort again
                  [a25]: false,
                  // need to halt store action or will keep storing
                  [s23]: null,
                  // reset storage key
                  [u23]: null
                },
                extensionState: {
                  [S18]: {
                    status: {
                      type: e16.System,
                      code: "STORE_ABORT"
                    }
                  }
                }
              });
              return;
            }
            throw l29(t24, {
              type: e16.Error,
              code: "STORE_ERROR",
              values: { error: e22 }
            }), e22;
          }
        }
        async function Q8(t24, { signal: o32 }) {
          if (!O12)
            return;
          t24 = l29(t24, {
            type: e16.System,
            code: "STORE_RESTORE_BUSY",
            progress: 1 / 0
          });
          const { valueKey: e22 } = i21, s23 = t24.state[e22];
          try {
            let a25 = await O12(s23, t24, {
              onprogress: U12(t24, { code: "STORE_RESTORE_BUSY" }),
              signal: o32
            });
            E12(t24, {
              // if response is a blob we need BlobLoader to load the source
              src: T(a25) ? a25 : t24.src,
              // if response is a file we can skip straight to file
              file: a2(a25) ? a25 : null,
              // new state
              state: {
                // remember storage key
                [e22]: s23
              },
              extensionState: {
                [S18]: {
                  // we can store this entry
                  canStore: true,
                  // done!
                  status: {
                    type: e16.System,
                    code: "STORE_RESTORE_COMPLETE"
                  }
                }
              }
            });
          } catch (a25) {
            if (t(o32, a25)) {
              l29(t24, {
                type: e16.System,
                code: "STORE_RESTORE_ABORT"
              });
              return;
            }
            throw l29(t24, {
              type: e16.Error,
              code: "STORE_RESTORE_ERROR",
              values: { error: a25 }
            }), a25;
          }
        }
        async function M14(t24, { signal: o32 }) {
          const { valueKey: e22, actionLoad: s23, actionStore: a25, shouldStore: u23 } = i21;
          try {
            const r24 = t24.state[e22];
            if (b2(r24))
              return;
            t24 = l29(t24, {
              type: e16.System,
              code: "STORE_RELEASE_BUSY",
              progress: 1 / 0
            });
            let c25 = false;
            if (u23) {
              const f17 = t24.state[a25] === false;
              c25 = await u23(t24) && f17;
            }
            if (O12 && !a2(t24.file) && !c25) {
              let f17 = await O12(r24, t24, {
                onprogress: U12(t24, {
                  code: "STORE_RELEASE_BUSY"
                }),
                signal: o32
              });
              E12(t24, {
                file: f17
              });
            }
            const v19 = {
              state: {
                [e22]: null,
                [s23]: null
              },
              extensionState: {
                [S18]: {
                  // we can store this entry
                  canStore: true,
                  status: {
                    type: e16.System,
                    code: "STORE_RELEASE_COMPLETE"
                  }
                }
              }
            };
            if (y16 ? await y16(r24, t24, {
              signal: o32
            }) !== false && E12(t24, v19) : E12(t24, v19), c25) {
              D16(t24);
              return;
            }
          } catch (r24) {
            if (t(o32, r24)) {
              l29(t24, {
                type: e16.System,
                code: "STORE_RELEASE_ABORT"
              });
              return;
            }
            throw l29(t24, {
              type: e16.Error,
              code: "STORE_RELEASE_ERROR",
              values: { error: r24 }
            }), r24;
          }
        }
        async function z12(t24) {
          const { valueKey: o32 } = i21, { entry: e22 } = t24;
          if (!y16)
            return;
          const s23 = e22.state[o32], a25 = !b2(s23), r24 = L12(e22)?.code !== "STORE_RESTORE_ERROR";
          if (!(!a25 || !r24))
            try {
              await y16(s23, e22);
            } catch {
            }
        }
        async function G10(t24) {
          const o32 = L12(t24), { valueKey: e22, actionStore: s23, actionLoad: a25, actionAbort: u23 } = i21, r24 = t24.state[e22] ?? null, c25 = b2(t24.state[s23]) ? null : t24.state[s23];
          if (b2(r24)) {
            E12(t24, {
              state: {
                [e22]: r24,
                [s23]: c25
              },
              extensionState: {
                [S18]: {
                  // so we can match on extension actions
                  actions: [s23, a25, u23],
                  // null means undetermined if we can activate, will trigger new test
                  canStore: null,
                  // awaiting new test
                  status: {
                    type: e16.System,
                    code: "STORE_LIMBO"
                  }
                }
              }
            });
            return;
          }
          if (o32.code !== "STORE_RESTORE_COMPLETE") {
            if (c25 !== false && o32.code === "STORE_COMPLETE") {
              d24(t24.id, M14), l29(t24, {
                type: e16.System,
                code: "STORE_IDLE"
              });
              return;
            }
            E12(t24, {
              state: {
                [e22]: r24,
                [s23]: c25
              },
              extensionState: {
                [S18]: {
                  canStore: true,
                  status: {
                    type: e16.Success,
                    code: "STORE_COMPLETE"
                  }
                }
              }
            });
          }
        }
        async function H10(t24) {
          const { valueKey: o32 } = i21, e22 = t24.state[o32], { canStore: s23 } = C17(t24);
          e22 && (s23 || l29(t24, {
            type: e16.Success,
            code: "STORE_COMPLETE"
          }));
        }
        async function V5(t24) {
          const { valueKey: o32 } = i21, e22 = t24.state[o32], s23 = M(t24) && a2(t24.file);
          E12(t24, {
            state: {
              [o32]: e22 ?? null
            },
            extensionState: {
              [S18]: {
                canStore: s23,
                status: {
                  type: e16.System,
                  code: s23 ? "STORE_READY" : "STORE_IDLE"
                }
              }
            }
          });
        }
        async function W7(t24) {
          const { actionStore: o32, shouldStore: e22 } = i21;
          if (!e22)
            return;
          const s23 = await e22(t24);
          E12(t24, {
            state: {
              [o32]: s23
            }
          });
        }
        async function j16(t24) {
          l29(t24, {
            code: "STORE_QUEUED",
            type: e16.System,
            progress: 1 / 0
          });
        }
        async function q12(t24) {
          const { valueKey: o32, parallel: e22, actionLoad: s23, actionStore: a25, actionAbort: u23, shouldStore: r24 } = i21, c25 = t24.state[a25], v19 = t24.state[s23], f17 = t24.state[u23], et2 = t24.state[o32], x16 = L12(t24), { canStore: T18 = null } = C17(t24), h22 = x16?.code === "STORE_BUSY", _13 = !b2(et2) && !h22;
          if (T18 === null) {
            d24(t24.id, V5);
            return;
          }
          if (c25 === null && r24) {
            if (f17 === false) {
              D16(t24);
              return;
            }
            d24(t24.id, W7);
            return;
          }
          const ot2 = !b2(O12);
          if (_13 && !a2(t24.file) && ot2 && v19 === true) {
            d24(t24.id, Q8, { parallel: e22 });
            return;
          }
          if (_13 && c25 === false) {
            d24(t24.id, M14);
            return;
          }
          if (T18 === false) {
            d24(t24.id, H10);
            return;
          }
          if (!_13 && T18 && (c25 === true && f17 === true)) {
            F14(t24.id, w17), h22 || E12(t24, {
              state: {
                [u23]: false,
                [a25]: null
              },
              extensionState: {
                [S18]: {
                  status: {
                    type: e16.System,
                    code: "STORE_READY"
                  }
                }
              }
            });
            return;
          }
          const st3 = x16?.code === "STORE_QUEUED", at2 = x16?.code === "STORE_ERROR";
          if (!_13 && !st3 && !at2 && !h22 && c25 === true && T18) {
            d24(t24.id, j16);
            return;
          }
          if (!_13 && !h22 && c25 === true && T18) {
            d24(t24.id, w17, {
              parallel: e22
            });
            return;
          }
        }
        function J8(t24) {
          const { valueKey: o32 } = i21;
          if (o32) {
            for (const e22 of t24)
              if (b2(e22.state[o32]))
                return B14({
                  type: e16.Error,
                  code: "STORE_AWAITING_COMPLETION",
                  meta: { flag: "customError" }
                });
            B14({
              type: e16.System,
              code: "VALIDATION_COMPLETE"
            });
          }
        }
        const X4 = m19("updateEntryData", G10), Z7 = m19("updateEntry", q12), $14 = m19("removeEntry", z12), tt2 = m19("updateEntries", J8);
        return {
          destroy() {
            X4(), Z7(), tt2(), $14();
          }
        };
      }
    });
  }

  // node_modules/filepond/esm/extensions/common/createTransformExtension.js
  function tt(L12) {
    const { name: d24, props: k10, factory: U12 } = L12;
    return z8({
      name: d24,
      type: "transform",
      props: {
        // default action props
        actionTransform: "transform",
        actionLoad: "load",
        shouldTransform: void 0,
        parallel: 1,
        filterEntry: (R12) => true,
        ...k10
      },
      factory: (R12, A20) => {
        const { props: f17 } = R12, {
          on: y16,
          updateEntry: u23,
          pushTask: m19,
          abortTask: b20,
          abortTasks: w17,
          setEntryExtensionStatus: p25,
          getEntryExtensionState: T18,
          setEntryExtensionState: C17,
          createProgressHandler: h22
        } = A20, {
          transformEntry: D16 = () => null,
          canTransformEntry: I18 = (t24) => M(t24) && c2(t24.file),
          prepareTransformEntry: N13 = void 0
        } = U12(R12, A20);
        async function v19(t24, { signal: o32 }) {
          const { actionTransform: n22, actionLoad: s23, shouldTransform: r24 } = f17;
          if (F(N13)) {
            t24 = p25(t24, {
              type: e16.System,
              code: "TRANSFORM_PREPARE",
              progress: 1 / 0
            });
            try {
              await N13(t24, {
                signal: o32,
                onprogress: h22(t24, { code: "TRANSFORM_PREPARE" })
              });
            } catch (l29) {
              if (t(o32, l29))
                return;
              p25(t24, {
                type: e16.Error,
                code: "TRANSFORM_PREPARE_ERROR",
                values: { error: l29 }
              });
              return;
            }
            p25(t24, {
              type: e16.System,
              code: "TRANSFORM_PREPARE_COMPLETE"
            });
          }
          t24 = p25(t24, {
            type: e16.System,
            code: "TRANSFORM_BUSY",
            progress: 1 / 0
          });
          let a25;
          try {
            a25 = await D16(t24, {
              signal: o32,
              onprogress: h22(t24, { code: "TRANSFORM_BUSY" })
            });
          } catch (l29) {
            if (t(o32, l29))
              return;
            if (p25(t24, {
              type: e16.Error,
              code: "TRANSFORM_ERROR",
              values: { error: l29 }
            }), F(r24))
              throw l29;
            return;
          }
          const c25 = {
            [n22]: F(r24) ? false : null
          };
          if (!a25) {
            u23(t24, {
              state: c25,
              extensionState: {
                [d24]: {
                  status: {
                    type: e16.System,
                    code: "TRANSFORM_CANCEL"
                  }
                }
              }
            });
            return;
          }
          let { file: e22, history: S18 } = a2(a25) ? { file: a25 } : a25;
          e22.lastModified <= t24.file.lastModified && (e22 = G4(e22, {
            lastModified: e22.lastModified + 1
          }));
          const { input: E12 } = T18(t24);
          u23(
            // current entry
            t24,
            // transformed file props
            {
              file: e22
            },
            // programmatically updated props
            {
              // we don't transform again
              state: {
                ...c25,
                [s23]: null
              },
              // did edit Entry
              extensionState: {
                [d24]: {
                  // the input file used
                  input: E12 ?? t24.file,
                  // data for this edit
                  history: S18,
                  // update status
                  status: {
                    type: e16.System,
                    code: "TRANSFORM_COMPLETE"
                  }
                }
              }
            }
          );
        }
        async function B14(t24) {
          const { actionTransform: o32 } = f17, { input: n22 } = T18(t24);
          w17(t24.id), u23(
            // current entry
            t24,
            // reset to original file
            {
              file: _11(n22)
            },
            // reset all changes
            {
              state: {
                [o32]: null
              },
              extensionState: {
                [d24]: {
                  input: null,
                  history: [],
                  status: {
                    type: e16.System,
                    code: "TRANSFORM_IDLE"
                  }
                }
              }
            }
          );
        }
        async function g12(t24) {
          const { actionTransform: o32, shouldTransform: n22 } = f17;
          if (!n22)
            return;
          const { input: s23 } = T18(t24);
          if (s23)
            return;
          const r24 = await n22(t24);
          u23(t24, {
            state: {
              [o32]: r24
            }
          });
        }
        async function _13(t24) {
          const { actionTransform: o32, filterEntry: n22 } = f17;
          let s23 = await I18(t24);
          s23 && (s23 = await n22(t24)), C17(t24, {
            canTransform: s23,
            actions: s23 ? [o32] : [],
            status: {
              type: e16.System,
              code: "TRANSFORM_IDLE"
            }
          });
        }
        async function Y10(t24) {
          const { actionLoad: o32 } = f17;
          u23(t24, {
            state: {
              [o32]: true
            }
          });
        }
        async function H10(t24) {
          if (!M(t24) || !a2(t24.file))
            return;
          const { actionTransform: o32, shouldTransform: n22 } = f17, { file: s23 } = t24, r24 = b2(t24.state[o32]) ? null : t24.state[o32], { canTransform: a25, input: c25 } = T18(t24);
          a25 !== null && (c25 && s23.lastModified >= c25.lastModified || (b20(t24.id, _13), u23(t24, {
            state: {
              // when `shouldTransform` is set we don't accept `false` for transform action
              [o32]: n22 && r24 === false ? null : r24
            },
            extensionState: {
              [d24]: {
                // the action string that triggers this transform extension
                actions: a25 ? [o32] : [],
                // null means undetermined if we can activate
                canTransform: null,
                // reset last transform date
                input: null,
                // now idle
                status: {
                  type: e16.System,
                  code: "TRANSFORM_LIMBO"
                }
              }
            }
          })));
        }
        async function W7(t24) {
          const { actionTransform: o32, actionLoad: n22, parallel: s23, shouldTransform: r24 } = f17;
          if (!M(t24))
            return;
          const { canTransform: a25 = null, input: c25 } = T18(t24), e22 = t24.state[o32], S18 = t24.state[n22], E12 = !b2(e22) && e22 !== false;
          if (a25 === false)
            return;
          if (E12 && S18 === null && !a2(t24.file)) {
            m19(t24.id, Y10);
            return;
          }
          if (a25 === null) {
            m19(t24.id, _13);
            return;
          }
          if (e22 === null && r24) {
            m19(t24.id, g12);
            return;
          }
          if (e22 === false && !!c25 && !r24) {
            m19(t24.id, B14, { parallel: s23 });
            return;
          }
          if (E12 && a25) {
            m19(t24.id, v19, { parallel: s23 });
            return;
          }
        }
        const j16 = y16("updateEntryData", H10), q12 = y16("updateEntry", W7);
        return {
          destroy() {
            q12(), j16();
          }
        };
      }
    });
  }

  // node_modules/filepond/esm/extensions/clipboard-source.js
  var v16 = z8({
    name: "ClipboardSource",
    type: "source",
    props: {
      shouldHandlePaste: () => true,
      preventAddEntries: void 0
    },
    factory: ({ props: o32, didSetProps: n22 }, { insertEntries: a25, setExtensionState: i21 }) => {
      let t24;
      function s23(e22) {
        const { shouldHandlePaste: d24, preventAddEntries: p25 } = o32;
        if (p25 || !e22.clipboardData || !d24(e22))
          return;
        const { items: c25, files: r24 } = e22.clipboardData;
        (!r24 || !r24.length) && ![...c25].some((l29) => l29.kind === "file") || (e22.preventDefault(), e22.stopPropagation(), a25({
          src: e22.clipboardData,
          origin: "clipboard"
        }));
      }
      return n22(() => {
        t24?.(), t24 = O9(document.documentElement, "paste", s23), i21({
          source: {
            type: "paste"
          }
        });
      }), {
        destroy: () => {
          t24?.();
        }
      };
    }
  });

  // node_modules/filepond/esm/utils/functionToBlob.js
  var o30 = (t24) => new Blob(["(", typeof t24 == "function" ? t24.toString() : t24, ")()"], {
    type: "application/javascript"
  });

  // node_modules/filepond/esm/utils/objectURL.js
  function t20(e22) {
    return URL.createObjectURL(e22);
  }

  // node_modules/filepond/esm/utils/thread.js
  var U11 = (n22) => `function () {self.onmessage = function (message) {(${n22.toString()}).apply(null, message.data.concat([function (err, response, transferList = []) {const message = { content: response, error: err };return self.postMessage(message, transferList);},{onprogress: function({ lengthComputable, loaded, total }) {self.postMessage({ type: 'progress', content: { lengthComputable, loaded, total }, error: null })}}]))}}`;
  var l26 = [];
  var s21 = [];
  var A19 = 5e3;
  function B11(n22, m19) {
    return n22 ? `${n22}/${m19.fileName}Worker.js` : m19;
  }
  function K6(n22, m19, R12 = {}) {
    return new Promise((h22, f17) => {
      const S18 = navigator.hardwareConcurrency, b20 = ({ fn: a25, args: v19, options: y16, abortQueuedTask: L12, promise: i21 }) => {
        const { signal: o32, transferList: M14 = [], onprogress: W7 } = y16;
        if (o32?.aborted) {
          i21.reject(o32.reason);
          return;
        }
        const E12 = !o3(a25), d24 = E12 ? a25.toString() : a25;
        let e22 = l26.find((r24) => r24.fnStr === d24 && !r24.busy);
        if (!e22) {
          if (l26.filter((t24) => t24.busy).length >= S18) {
            let t24;
            const c25 = () => {
              a(
                s21,
                (g12) => g12 === t24
              ), i21.reject(o32?.reason);
            };
            t24 = {
              fn: a25,
              fnStr: d24,
              args: v19,
              options: y16,
              abortQueuedTask: c25,
              promise: { resolve: h22, reject: f17 }
            }, s21.push(t24), o32?.addEventListener("abort", c25, { once: true });
            return;
          }
          const r24 = E12 ? t20(o30(U11(a25))) : d24, u23 = new window.Worker(r24);
          u23.addEventListener("error", f17), e22 = {
            busy: false,
            fnStr: d24,
            url: r24,
            worker: u23,
            terminationTimeout: void 0,
            terminate: () => {
              clearTimeout(e22.terminationTimeout), e22.worker.terminate(), u23.removeEventListener("error", f17), r24.startsWith("blob:") && URL.revokeObjectURL(r24), a(
                l26,
                (t24) => t24 === e22
              ), s21.length && b20(s21.shift());
            }
          }, l26.find((t24) => t24.busy === false)?.terminate(), l26.push(e22);
        }
        e22.busy = true, L12 && o32?.removeEventListener("abort", L12);
        const w17 = () => {
          e22.terminate(), i21.reject(o32?.reason);
        };
        clearTimeout(e22.terminationTimeout), e22.worker.onmessage = function(r24) {
          const { type: u23, content: p25, error: t24 } = r24.data;
          if (u23 === "progress") {
            W7 && W7(p25);
            return;
          }
          clearTimeout(e22.terminationTimeout), e22.terminationTimeout = setTimeout(() => {
            e22.terminate();
          }, A19), t24 !== null ? i21.reject(t24) : i21.resolve(p25), o32?.removeEventListener("abort", w17);
          const c25 = s21.filter(
            (T18) => T18.fnStr === e22.fnStr
          );
          if (!c25.length) {
            e22.busy = false;
            return;
          }
          const g12 = c25.shift();
          a(s21, (T18) => T18 === g12), a20(() => {
            e22.busy = false, b20(g12);
          });
        }, o32?.addEventListener("abort", w17, { once: true }), e22.worker.postMessage(v19, M14);
      };
      b20({ fn: n22, args: m19, options: R12, promise: { resolve: h22, reject: f17 } });
    });
  }

  // node_modules/filepond/esm/workers/readFile.js
  function d21(a25, r24, { onprogress: n22 }) {
    const e22 = new FileReader();
    e22.onprogress = n22, e22.onloadend = () => r24(null, { dataURL: e22.result }), e22.onerror = (o32) => r24(o32), e22.readAsDataURL(a25);
  }
  d21.fileName = "readFile";

  // node_modules/filepond/esm/extensions/data-url-store.js
  var y13 = mt({
    name: "DataURLStore",
    props: {
      workersURL: void 0
    },
    factory: ({ props: t24 }) => ({
      storeEntry: async (r24, { onprogress: e22, signal: o32 }) => {
        const { workersURL: a25 } = t24;
        return M(r24) ? (await K6(B11(a25, d21), [r24.file], {
          signal: o32,
          onprogress: e22
        })).dataURL : void 0;
      }
    })
  });

  // node_modules/filepond/esm/extensions/file-name-transform.js
  var b18 = tt({
    name: "FileNameTransform",
    props: {
      actionTransform: "renameFile",
      sanitizeName: I12,
      renameEntry: (t24, o32) => {
      }
    },
    factory: ({ props: t24, extensionName: o32 }) => ({
      transformEntry: async (n22) => {
        const { renameEntry: c25, sanitizeName: f17, actionTransform: i21 } = t24, { name: a25 = "" } = n22, l29 = P9(a25) ?? "", N13 = S13(a25) ?? "", r24 = [...n22.extensionState[o32].history ?? []], s23 = (o3(n22.state[i21]) ? n22.state[i21] : null) || await c25(n22, {
          basename: l29,
          extension: N13,
          history: [...r24]
        });
        if (!o3(s23))
          return;
        const e22 = f17(s23);
        if (!e22.length || e22 === n22.file.name)
          return;
        const E12 = [...r24, n22.file.name];
        return {
          file: A14(n22.file, e22),
          history: E12
        };
      }
    })
  });

  // node_modules/filepond/esm/extensions/file-size-validator.js
  var p23 = $10({
    name: "FileSizeValidator",
    props: {
      minSize: 0,
      maxSize: 1 / 0,
      byteUnits: void 0
    },
    factory: ({ didSetProps: o32 }) => {
      const t24 = {
        min: 0,
        max: 1 / 0
      }, i21 = {
        min: null,
        minUnit: null,
        max: null,
        maxUnit: null
      };
      return o32(({ minSize: n22, maxSize: a25, byteUnits: e22 }) => {
        e22 = e22 || j9(a25) || j9(n22) || "mega", t24.min = N7(n22), t24.max = N7(a25);
        const [s23, u23] = U6(t24.min, { byteUnits: e22 }).split(" "), [x16, c25] = U6(t24.max, { byteUnits: e22 }).split(" ");
        i21.min = s23, i21.minUnit = u23, i21.max = x16, i21.maxUnit = c25;
      }), {
        validateEntry: (n22) => {
          const { size: a25 } = n22.file;
          return a25 < t24.min ? {
            code: "VALIDATION_FILE_SIZE_UNDERFLOW",
            values: {
              minSize: i21.min,
              minSizeUnit: `unit${i21.minUnit}`
            }
          } : a25 > t24.max ? {
            code: "VALIDATION_FILE_SIZE_OVERFLOW",
            values: {
              maxSize: i21.max,
              maxSizeUnit: `unit${i21.maxUnit}`
            }
          } : null;
        },
        canValidateEntry: (n22) => M(n22) && c2(n22.file)
      };
    }
  });

  // node_modules/filepond/esm/utils/media.js
  function m17(t24, i21) {
    const e22 = new Uint8Array(
      t24.buffer,
      t24.byteOffset,
      i21 ? Math.min(t24.byteLength, i21) : t24.byteLength
    );
    return l27 || (l27 = new TextDecoder()), l27.decode(e22);
  }
  function N11(t24) {
    return x(t24) ? y14(t24) : B(t24) ? j14(t24) : Promise.resolve(null);
  }
  async function y14(t24, i21) {
    const { bytesToRead: e22 = 65536 } = {}, n22 = await t24.slice(0, e22).arrayBuffer(), r24 = new DataView(n22);
    let o32;
    return S17(r24) ? o32 = P13(r24) : R11(r24) ? o32 = E11(r24) : V3(r24) ? o32 = I17(r24) : G7(r24) ? o32 = B12(r24) : z11(r24) ? o32 = L9(r24) : (W5(r24) || k8(r24)) && (o32 = x14(r24)), o32 || O11(t24);
  }
  var l27;
  var F13 = /<svg(?:\s|\/?>)/i;
  function z11(t24) {
    const i21 = m17(t24, 512);
    return F13.test(i21);
  }
  function L9(t24) {
    performance.now();
    const i21 = m17(t24);
    let e22 = parseFloat(E2(i21, /width=(?:"|')([0-9.]+)/i) ?? ""), n22 = parseFloat(E2(i21, /height=(?:"|')([0-9.]+)/i) ?? "");
    if (!e22 || !n22) {
      const [, , r24, o32] = (E2(i21, /viewBox=(?:"|')([0-9,. ]+)/i) ?? "").split(/ |,/).map((f17) => f17.trim()).map((f17) => parseFloat(f17));
      e22 = r24, n22 = o32;
    }
    return !e22 || !n22 ? e13(300, 150) : e13(Math.round(e22), Math.round(n22));
  }
  function S17(t24) {
    return t24.getUint16(0) === 65496;
  }
  function P13(t24) {
    const { byteLength: i21 } = t24;
    let e22 = 2;
    for (; e22 < i21 - 7; ) {
      const n22 = t24.getUint16(e22), r24 = t24.getUint16(e22 + 2);
      if ((n22 & 65280) === 65280 && n22 >= 65472 && n22 <= 65487)
        return e13(t24.getUint16(e22 + 7), t24.getUint16(e22 + 5));
      e22 += r24 + 2;
    }
    return null;
  }
  function R11(t24) {
    return t24.getUint32(0) === 2303741511;
  }
  function E11(t24) {
    return e13(t24.getUint32(16), t24.getUint32(20));
  }
  function V3(t24) {
    return t24.getUint32(0) === 1380533830 || t24.getUint32(8) === 1464156752;
  }
  function I17(t24) {
    const { byteLength: i21 } = t24, e22 = 1464156752, n22 = 1380533830, r24 = 1448097880, o32 = 1448097824, f17 = 1448097868, d24 = (g12, u23) => g12.getUint8(u23) | g12.getUint8(u23 + 1) << 8 | g12.getUint8(u23 + 2) << 16;
    if (i21 < 16 || t24.getUint32(0, false) !== n22 || t24.getUint32(8, false) !== e22)
      return null;
    let a25 = 12;
    for (; a25 + 8 <= i21; ) {
      const g12 = t24.getUint32(a25, false), u23 = t24.getUint32(a25 + 4, true), s23 = a25 + 8;
      if (s23 + u23 > i21) break;
      if (g12 === r24)
        return e13(
          1 + d24(t24, s23 + 4),
          1 + d24(t24, s23 + 7)
        );
      if (g12 === o32 && u23 >= 10 && t24.getUint8(s23 + 3) === 157 && t24.getUint8(s23 + 4) === 1 && t24.getUint8(s23 + 5) === 42)
        return e13(
          // only interested in the first 14 bits (& 0x3fff)
          t24.getUint16(s23 + 6, true) & 16383,
          t24.getUint16(s23 + 8, true) & 16383
        );
      if (g12 === f17 && u23 >= 5 && t24.getUint8(s23) === 47) {
        const h22 = t24.getUint32(s23 + 1, true);
        return e13((h22 & 16383) + 1, (h22 >>> 14 & 16383) + 1);
      }
      a25 = s23 + u23 + u23 % 2;
    }
    return null;
  }
  function G7(t24) {
    return t24.getUint32(0) === 1195984440;
  }
  function B12(t24) {
    return e13(t24.getUint16(6, true), t24.getUint16(8, true));
  }
  var M11 = [
    1751476579,
    // 'heic'
    1751476600,
    // 'heix'
    1751476589,
    // 'heim'
    1751476595,
    // 'heis'
    1835623985,
    // 'mif1'
    1835623985
    // 'msf1'
  ];
  function W5(t24) {
    if (t24.getUint32(4) !== 1718909296)
      return false;
    const e22 = t24.getUint32(8);
    return M11.includes(e22);
  }
  function k8(t24) {
    if (t24.getUint32(4) !== 1718909296)
      return false;
    const e22 = t24.getUint32(8, false);
    return e22 === 1635150182 || e22 === 1635150195;
  }
  function x14(t24) {
    const { byteLength: i21 } = t24;
    let e22 = 0;
    for (; e22 < i21 - 16; ) {
      const n22 = t24.getUint32(e22), r24 = t24.getUint32(e22 + 4);
      if (r24 === 1835365473) {
        e22 += 12;
        continue;
      }
      if (r24 === 1768977008 || r24 === 1768973167) {
        e22 += 8;
        continue;
      }
      if (r24 === 1769173093)
        return e13(t24.getUint32(e22 + 12), t24.getUint32(e22 + 16));
      e22 += n22 > 8 ? n22 : 8;
    }
    return null;
  }
  function O11(t24) {
    return new Promise((i21, e22) => {
      const n22 = new Image();
      n22.onerror = (r24) => {
        URL.revokeObjectURL(n22.src), e22(new Error("Unknown"));
      }, n22.onload = () => {
        const { naturalWidth: r24, naturalHeight: o32 } = n22;
        URL.revokeObjectURL(n22.src), i21({
          width: r24,
          height: o32
        });
      }, n22.src = URL.createObjectURL(t24);
    });
  }
  async function j14(t24, i21) {
    const { bytesToRead: e22 = 65536 } = {}, n22 = await t24.slice(0, e22).arrayBuffer(), r24 = new DataView(n22);
    let o32;
    return D14(r24) && (o32 = H8(r24)), o32 || T16(t24);
  }
  function D14(t24) {
    return t24.getUint32(4) === 1718909296;
  }
  function H8(t24) {
    const { byteLength: i21 } = t24;
    let e22 = 0;
    for (; e22 < i21; ) {
      const n22 = t24.getUint32(e22), r24 = t24.getUint32(e22 + 4);
      if (r24 === 1836019574) {
        e22 += 8;
        continue;
      }
      if (r24 === 1953653099) {
        e22 += 8;
        continue;
      }
      if (r24 === 1953196132)
        return e13(
          t24.getUint32(e22 + n22 - 8) >> 16,
          t24.getUint32(e22 + n22 - 4) >> 16
        );
      e22 += n22 > 8 ? n22 : 8;
    }
    return null;
  }
  function T16(t24) {
    return new Promise((i21, e22) => {
      const n22 = document.createElement("video");
      n22.preload = "metadata", n22.onerror = e22, n22.onloadedmetadata = () => {
        const { videoWidth: r24, videoHeight: o32 } = n22;
        URL.revokeObjectURL(n22.src), i21({
          width: r24,
          height: o32
        });
      }, n22.src = URL.createObjectURL(t24);
    });
  }

  // node_modules/filepond/esm/workers/transformImage.js
  function r21(e22, t24, m19, c25) {
    const l29 = t24 ? [e22, ...Object.values(t24), m19] : [e22, m19];
    createImageBitmap.apply(null, l29).then((a25) => {
      c25(null, a25, [a25]);
    }).catch((a25) => {
      c25(a25);
    });
  }
  r21.fileName = "transformImage";

  // node_modules/filepond/esm/extensions/image-bitmap-transform.js
  var $12 = tt({
    name: "ImageBitmapTransform",
    props: {
      actionTransform: "transformImage",
      width: void 0,
      height: void 0,
      upscale: false,
      fit: "contain",
      aspectRatio: void 0,
      type: void 0,
      quality: "medium",
      compression: 0.98,
      workersURL: void 0,
      shouldTransform: () => true
    },
    factory: ({ props: v19, extensionName: z12 }) => ({
      canTransformEntry: (o32) => M(o32) && x(o32.file) && !/svg/i.test(o32.file.type),
      transformEntry: async (o32, { signal: c25 }) => {
        const {
          aspectRatio: f17,
          width: d24,
          height: l29,
          upscale: F14,
          fit: p25,
          quality: T18,
          compression: E12,
          type: I18,
          workersURL: R12
        } = v19, { file: s23 } = o32, x16 = [...o32.extensionState[z12].history ?? []], h22 = await y14(s23);
        if (h22 === null || w8(h22))
          throw "Failed to read image size";
        const e22 = P7(L5(h22, f17), Math.round);
        let t24 = n15(e22);
        if (d24 || l29) {
          const n22 = e22.width / e22.height, a25 = f17 || n22;
          let i21 = d24, r24 = l29;
          if (r24 ? i21 || (i21 = r24 * a25) : r24 = i21 / a25, t24.width = i21, t24.height = r24, p25 === "contain" ? i21 > r24 ? t24.width = r24 * a25 : t24.height = i21 / a25 : p25 === "cover" && (i21 > r24 ? t24.height = i21 / a25 : t24.width = r24 * a25), !F14 && (t24.width > e22.width || t24.height > e22.height)) {
            const b20 = Math.min(
              e22.width / t24.width,
              e22.height / t24.height
            );
            t24.width *= b20, t24.height *= b20;
          }
        }
        let m19;
        try {
          m19 = await K6(
            B11(R12, r21),
            [
              s23,
              e22,
              {
                resizeWidth: Math.round(t24.width),
                resizeHeight: Math.round(t24.height),
                resizeQuality: T18,
                imageOrientation: "from-image"
              }
            ],
            {
              signal: c25
            }
          );
        } catch (n22) {
          throw t(c25, n22) ? n22 : "Failed to create image bitmap";
        }
        const g12 = new OffscreenCanvas(m19.width, m19.height), w17 = g12.getContext("bitmaprenderer");
        if (w17 === null)
          throw "Failed to create bitmap renderer";
        w17.transferFromImageBitmap(m19);
        let u23;
        try {
          u23 = await g12.convertToBlob({
            type: I18 || s23.type,
            quality: E12
          });
        } catch {
          throw "Failed to convert canvas to blob";
        }
        const y16 = $7(u23, s23.name);
        return {
          file: y16,
          history: [...x16, y16]
        };
      }
    })
  });

  // node_modules/filepond/esm/extensions/list-count-validator.js
  var d22 = z8({
    name: "ListCountValidator",
    type: "validator",
    props: {
      minFiles: 0,
      maxFiles: 1 / 0
    },
    factory: ({ props: a25, didSetProps: l29 }, { on: m19, setExtensionStatus: e22 }) => {
      let n22 = false;
      l29(({ minFiles: i21, maxFiles: t24 }) => {
        n22 = i21 !== 0 || t24 !== 1 / 0;
      });
      function u23(i21) {
        if (!n22)
          return;
        const t24 = i21.length, { minFiles: o32, maxFiles: s23 } = a25;
        if (t24 < o32)
          return e22({
            type: e16.Error,
            code: "VALIDATION_LIST_ENTRY_COUNT_UNDERFLOW",
            values: { minFiles: o32, minFilesUnit: "unitFiles" }
          });
        if (t24 > s23)
          return e22({
            type: e16.Error,
            code: "VALIDATION_LIST_ENTRY_COUNT_OVERFLOW",
            values: { maxFiles: s23, maxFilesUnit: "unitFiles" }
          });
        e22({
          type: e16.System,
          code: "VALIDATION_COMPLETE"
        });
      }
      const p25 = m19("updateEntries", u23);
      return {
        destroy: () => {
          p25();
        }
      };
    }
  });

  // node_modules/filepond/esm/extensions/list-size-validator.js
  var _12 = z8({
    name: "ListSizeValidator",
    type: "validator",
    props: {
      minListSize: 0,
      maxListSize: 1 / 0,
      byteUnits: void 0
    },
    factory: ({ didSetProps: c25 }, { on: p25, setExtensionStatus: a25, getEntries: x16 }) => {
      const i21 = {
        min: 0,
        max: 1 / 0
      }, t24 = {
        min: null,
        minUnit: null,
        max: null,
        maxUnit: null
      };
      let l29 = false;
      c25(({ minListSize: m19, maxListSize: e22, byteUnits: n22 }) => {
        n22 = n22 || j9(e22) || j9(m19) || "mega", i21.min = N7(m19 || 0), i21.max = N7(e22 || 1 / 0);
        const [r24, d24] = U6(i21.min, { byteUnits: n22 }).split(" "), [S18, A20] = U6(i21.max, { byteUnits: n22 }).split(" ");
        t24.min = r24, t24.minUnit = d24, t24.max = S18, t24.maxUnit = A20, l29 = i21.min !== 0 || i21.max !== 1 / 0, s23(x16());
      });
      function s23(m19) {
        if (!l29)
          return;
        const e22 = u5(m19).reduce(
          // @ts-ignore
          (n22, r24) => n22 + (c2(r24.file) ? r24.size : 0),
          0
        );
        if (e22 < i21.min)
          return a25({
            type: e16.Error,
            code: "VALIDATION_INVALID",
            subcode: "VALIDATION_LIST_SIZE_UNDERFLOW",
            values: {
              minSize: t24.min,
              minSizeUnit: `unit${t24.minUnit}`
            }
          });
        if (e22 > i21.max)
          return a25({
            type: e16.Error,
            code: "VALIDATION_INVALID",
            subcode: "VALIDATION_LIST_SIZE_OVERFLOW",
            values: {
              maxSize: t24.max,
              maxSizeUnit: `unit${t24.maxUnit}`
            }
          });
        a25({
          type: e16.System,
          code: "VALIDATION_COMPLETE"
        });
      }
      const L12 = p25("updateEntries", s23);
      return {
        destroy: () => {
          L12();
        }
      };
    }
  });

  // node_modules/filepond/esm/extensions/media-resolution-validator.js
  var y15 = [
    [1, "1:1"],
    [0.5, "1:2"],
    [16 / 9, "16:9"],
    [16 / 10, "16:10"],
    [21 / 9, "21:9"],
    [3 / 2, "3:2"],
    [4 / 3, "4:3"],
    [5 / 4, "5:4"],
    [1.85, "1.85:1"],
    [2.39, "2.39:1"]
  ];
  var M12 = y15.reduce(
    (i21, [u23, I18]) => {
      i21[u23] = I18;
      const [E12, O12] = I18.split(":");
      return i21[1 / u23] = `${O12}:${E12}`, i21;
    },
    {}
  );
  function P14(i21) {
    return `${Math.round(i21 / 1e6)}`;
  }
  function C16(i21, u23) {
    const I18 = u23[i21];
    return I18 || (i21 % 1 == 0 ? `${i21}:1` : i21.toPrecision(2));
  }
  var b19 = $10({
    name: "MediaResolutionValidator",
    props: {
      toNaturalResolution: P14,
      toNaturalAspectRatio: C16
    },
    factory: ({ props: i21, didSetProps: u23 }, { updateEntry: I18 }) => {
      let E12 = false, O12 = false, N13 = false, V5 = false, S18 = false;
      return u23(
        ({
          minWidth: t24 = 1,
          maxWidth: H10 = 1 / 0,
          minHeight: f17 = 1,
          maxHeight: e22 = 1 / 0,
          minResolution: n22 = 1,
          maxResolution: o32 = 1 / 0,
          minAspectRatio: s23 = 0,
          maxAspectRatio: a25 = 1 / 0
        }) => {
          E12 = t24 > 0 || H10 < 1 / 0, O12 = f17 > 0 || e22 < 1 / 0, N13 = n22 > 0 || o32 < 1 / 0, V5 = s23 > 0 || a25 < 1 / 0, S18 = E12 || O12 || N13 || V5;
        }
      ), {
        validateEntry: async (t24) => {
          if (!M(t24) || !a2(t24.file))
            return null;
          const { file: H10 } = t24;
          if (!S18)
            return null;
          const f17 = await N11(H10);
          if (f17 === null)
            return {
              code: "VALIDATION_MEDIA_SIZE_UNAVAILABLE"
            };
          I18(t24, {
            meta: {
              size: f17
            }
          });
          const { width: e22, height: n22 } = f17, {
            minWidth: o32,
            maxWidth: s23,
            minHeight: a25,
            maxHeight: r24,
            minResolution: _13,
            maxResolution: c25,
            minAspectRatio: T18,
            maxAspectRatio: R12,
            toNaturalResolution: d24,
            toNaturalAspectRatio: D16
          } = i21;
          if (E12 && (e22 < o32 || e22 > s23)) {
            const A20 = e22 < o32, l29 = e22 > s23;
            if (o32 > 1 && s23 < 1 / 0)
              return {
                code: o32 === s23 ? "VALIDATION_MEDIA_WIDTH_MISMATCH" : "VALIDATION_MEDIA_WIDTH_RANGE_MISMATCH",
                values: {
                  minWidth: o32,
                  minWidthUnit: "unitPixels",
                  maxWidth: s23,
                  maxWidthUnit: "unitPixels"
                }
              };
            if (A20)
              return {
                code: "VALIDATION_MEDIA_WIDTH_UNDERFLOW",
                values: { minWidth: o32, minWidthUnit: "unitPixels" }
              };
            if (l29)
              return {
                code: "VALIDATION_MEDIA_WIDTH_OVERFLOW",
                values: { maxWidth: s23, maxWidthUnit: "unitPixels" }
              };
          }
          if (O12 && (n22 < a25 || n22 > r24)) {
            const A20 = n22 < a25, l29 = n22 > r24;
            if (a25 > 1 && r24 < 1 / 0)
              return {
                code: a25 === r24 ? "VALIDATION_MEDIA_HEIGHT_MISMATCH" : "VALIDATION_MEDIA_HEIGHT_RANGE_MISMATCH",
                values: {
                  minHeight: a25,
                  minHeightUnit: "unitPixels",
                  maxHeight: r24,
                  maxHeightUnit: "unitPixels"
                }
              };
            if (A20)
              return {
                code: "VALIDATION_MEDIA_HEIGHT_UNDERFLOW",
                values: { minHeight: a25, minHeightUnit: "unitPixels" }
              };
            if (l29)
              return {
                code: "VALIDATION_MEDIA_HEIGHT_OVERFLOW",
                values: { maxHeight: r24, maxHeightUnit: "unitPixels" }
              };
          }
          const m19 = e22 * n22;
          if (N13 && (m19 < _13 || m19 > c25)) {
            const A20 = m19 < _13, l29 = m19 > c25;
            if (_13 > 1 && c25 < 1 / 0)
              return {
                code: _13 === c25 ? "VALIDATION_MEDIA_RESOLUTION_MISMATCH" : "VALIDATION_MEDIA_RESOLUTION_RANGE_MISMATCH",
                values: {
                  minResolution: d24(_13),
                  maxResolution: d24(c25)
                }
              };
            if (A20)
              return {
                code: "VALIDATION_MEDIA_RESOLUTION_UNDERFLOW",
                values: { minResolution: d24(_13) }
              };
            if (l29)
              return {
                code: "VALIDATION_MEDIA_RESOLUTION_OVERFLOW",
                values: { maxResolution: d24(c25) }
              };
          }
          const L12 = e22 / n22;
          if (V5 && (L12 < T18 || L12 > R12)) {
            const A20 = L12 < T18, l29 = L12 > R12;
            if (T18 > 0 && R12 < 1 / 0)
              return {
                code: T18 === R12 ? "VALIDATION_MEDIA_ASPECT_RATIO_MISMATCH" : "VALIDATION_MEDIA_ASPECT_RATIO_RANGE_MISMATCH",
                values: {
                  minAspectRatio: D16(T18, M12),
                  maxAspectRatio: D16(R12, M12)
                }
              };
            if (A20)
              return {
                code: "VALIDATION_MEDIA_ASPECT_RATIO_UNDERFLOW",
                values: {
                  minAspectRati: D16(T18, M12)
                }
              };
            if (l29)
              return {
                code: "VALIDATION_MEDIA_ASPECT_RATIO_OVERFLOW",
                values: {
                  maxAspectRatio: D16(R12, M12)
                }
              };
          }
          return null;
        },
        canValidateEntry: (t24) => M(t24) && (x(t24.file) || B(t24.file))
      };
    }
  });

  // node_modules/filepond/esm/locales/en-gb.js
  var i18 = {
    // default
    abort: "Abort",
    remove: "Remove",
    reset: "Reset",
    undo: "Undo",
    cancel: "Cancel",
    import: "Import",
    store: "Store",
    revert: "Revert",
    busy: "Busy",
    loading: "Loading",
    close: "Close",
    // units
    unitB: {
      1: "byte",
      else: "bytes"
    },
    unitKB: "KB",
    unitMB: "MB",
    unitGB: "GB",
    unitTB: "TB",
    unitPB: "PB",
    unitKiB: "KiB",
    unitMiB: "MiB",
    unitGiB: "GiB",
    unitTiB: "TiB",
    unitPiB: "PiB",
    unitPixels: {
      1: "pixel",
      else: "pixels"
    },
    unitFiles: {
      1: "file",
      else: "files"
    },
    // extension status
    error: "Error",
    warning: "Warning",
    success: "Success",
    info: "Info",
    system: "System",
    // capabilities labels
    descriptionBrowse: "[Select {{maxFilesUnit}}]",
    descriptionBrowseDrop: "Drop {{maxFilesUnit}} here, or [browse]",
    descriptionBrowseDropSelect: "Drop {{maxFilesUnit}} here, [browse], or select from:",
    descriptionBrowseSelect: "[Browse], or select {{maxFilesUnit}} from:",
    descriptionSelect: "Select {{maxFilesUnit}} from:",
    // file types (these also match with image/*, video/*, and audio/*)
    fileMainTypeImage: "image",
    fileMainTypeVideo: "video",
    fileMainTypeAudio: "audio",
    fileMainTypeApplication: "file",
    // assist
    assistAbort: "Tap to cancel",
    assistUndo: "Tap to undo",
    // file status
    loadError: "Failed to load file.",
    // data transfer status
    loadDataTransferProgress: "Loading files",
    loadDataTransferInfo: "Processed {{processedFiles}} of {{totalFiles}} files",
    // validation fallback if no subcode set
    validationInvalid: "Invalid file.",
    validationFileNameMissing: "File name missing.",
    // file list status
    validationInvalidEntries: "The file list contains invalid items.",
    validationInvalidState: "The file list is in an invalid state.",
    validationInvalidBusy: "The file list is busy.",
    validationInvalidEmpty: {
      template: "Please select {{files}}.",
      variables: {
        files: {
          context: "multiple",
          map: {
            false: "a file",
            true: "one or more files"
          }
        }
      }
    },
    // screenreader accessibility
    ariaRequired: "required",
    ariaNoEntries: "No {{maxFilesUnit}} selected",
    ariaSingleEntry: "Selected {{name}}",
    ariaMultipleEntries: "{{count}} files selected",
    ariaItemRoleDescription: "Sortable",
    ariaDragDescription: "Press space to pick up and drop an item. Use the up and down arrow keys to move it to a new position.",
    ariaDragStateDrop: "Dropped {{name}} at position {{position}}",
    ariaDragStateGrab: "Picked up {{name}} at position {{position}}",
    ariaDragStateSort: "Moved {{name}} to position {{position}} of {{total}}"
  };
  var e21 = {
    mediaEdit: "Edit",
    mediaPlay: "Play",
    mediaPause: "Pause",
    mediaSilent: "No audio",
    mediaUnmute: "Unmute",
    mediaMute: "Mute",
    mediaFullscreen: "Fullscreen",
    mediaLoadError: "Failed to load {{fileMainType}}.",
    mediaPlayError: "Failed to play video."
  };
  var t21 = {
    storeError: "Failed to store file.",
    storeRestoreError: "Failed to load file.",
    storeRestoreProgress: "Loading {{progress}}%",
    storeStorageQueued: "Awaiting upload",
    storeStorageProgress: "Uploading {{progress}}%",
    storeStorageComplete: "Upload complete",
    storeAwaitingCompletion: "Not all files have been stored."
  };
  var a22 = {
    transformEditBusy: "Editing file data",
    transformError: "Failed to edit file data, please try again."
  };
  var o31 = {
    validationFileMimeTypeMismatch: {
      template: "This file type is not allowed. {{accepted}}.",
      variables: {
        accepted: {
          context: "count",
          map: {
            1: "File must be of type {{accept}}",
            else: "Accepted file types are: {{accept}}"
          }
        }
      }
    }
  };
  var n20 = {
    validationFileExtensionMismatch: {
      template: "This file extension is not allowed. {{accepted}}.",
      variables: {
        accepted: {
          context: "count",
          map: {
            1: "File must have the {{accept}} extension",
            else: "Accepted extensions are: {{accept}}"
          }
        }
      }
    }
  };
  var s22 = {
    validationFileNameMissing: "File name missing.",
    validationFileNameMismatch: "This file name is invalid."
  };
  var l28 = {
    validationFileSizeUnderflow: "This file is too small. Minimum size is {{minSize}} {{minSizeUnit}}.",
    validationFileSizeOverflow: "This file is too large. Maximum size is {{maxSize}} {{maxSizeUnit}}."
  };
  var d23 = {
    validationListSizeUnderflow: "Total file size is too small. Minimum total size is {{minSize}} {{minSizeUnit}}.",
    validationListSizeOverflow: "Total file size is too large. Maximum total size is {{maxSize}} {{maxSizeUnit}}."
  };
  var r22 = {
    validationMediaSizeUnavailable: "Failed to read media size.",
    validationMediaWidthRangeMismatch: "The {{fileMainType}} width is invalid. Width must be between {{minWidth}} and {{maxWidth}} {{maxWidthUnit}}.",
    validationMediaWidthMismatch: "The {{fileMainType}} width is invalid. Width must be {{maxWidth}} {{maxWidthUnit}}.",
    validationMediaWidthUnderflow: "The {{fileMainType}} is too small. Minimum width is {{minWidth}} {{minWidthUnit}}.",
    validationMediaWidthOverflow: "The {{fileMainType}} is too large. Maximum width is {{maxWidth}} {{maxWidthUnit}}.",
    validationMediaHeightRangeMismatch: "The {{fileMainType}} height is invalid. Height must be between {{minHeight}} and {{maxHeight}} {{maxHeightUnit}}.",
    validationMediaHeightMismatch: "The {{fileMainType}} height is invalid. Height must be {{maxHeight}} {{maxHeightUnit}}.",
    validationMediaHeightUnderflow: "The {{fileMainType}} is too small. Minimum height is {{minHeight}} {{minHeightUnit}}.",
    validationMediaHeightOverflow: "The {{fileMainType}} is too large. Maximum height is {{maxHeight}} {{maxHeightUnit}}.",
    validationMediaResolutionRangeMismatch: "The {{fileMainType}} resolution is invalid. Resolution must be between {{minResolution}}MP and {{maxResolution}}MP.",
    validationMediaResolutionMismatch: "The {{fileMainType}} resolution is invalid. Resolution must be {{maxResolution}}MP.",
    validationMediaResolutionUnderflow: "The {{fileMainType}} resolution is invalid. Minimum resolution is {{minResolution}}MP.",
    validationMediaResolutionOverflow: "The {{fileMainType}} resolution is invalid. Maximum resolution is {{maxResolution}}MP.",
    validationMediaAspectRatioRangeMismatch: "The {{fileMainType}} aspect ratio is invalid. Aspect ratio must be between {{minAspectRatio}} and {{maxAspectRatio}}.",
    validationMediaAspectRatioMismatch: "The {{fileMainType}} aspect ratio is invalid. Aspect ratio must be  {{maxAspectRatio}}.",
    validationMediaAspectRatioUnderflow: "The {{fileMainType}} aspect ratio is invalid. Minimum aspect ratio is {{minAspectRatio}}.",
    validationMediaAspectRatioOverflow: "The {{fileMainType}} aspect ratio is invalid. Maximum aspect ratio is {{maxAspectRatio}}."
  };
  var m18 = {
    validationListEntryCountUnderflow: "Too few files in the list. Minimum amount is {{minFiles}} {{minFilesUnit}}.",
    validationListEntryCountOverflow: "Too many files in the list. Maximum amount is {{maxFiles}} {{maxFilesUnit}}."
  };
  var c22 = {
    ...l28,
    ...o31,
    ...n20,
    ...s22,
    ...r22,
    ...d23,
    ...m18
  };
  var p24 = {
    device: "Device"
  };
  var u22 = {
    link: "Link"
  };
  var v17 = {
    camera: "Camera",
    capture: "Capture",
    record: "Record"
  };
  var h20 = {
    ...p24,
    ...u22,
    ...v17
  };
  var f15 = {
    ...i18,
    ...t21,
    ...e21,
    ...c22,
    ...a22,
    ...h20
  };

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaPane/index.css.js
  var a23 = "media-pane{position:relative;display:block;pointer-events:none;min-width:0;min-height:0;width:100%;height:100%;aspect-ratio:var(--_aspect-ratio);clip-path:inset(var(--_mask-top) var(--_mask-right) var(--_mask-bottom) var(--_mask-left) round var(--media-border-radius, 0));--_px: calc(var(--_pan-x) * var(--_overflow-amount));--_py: calc(var(--_pan-y) * var(--_overflow-amount));--_s: calc(var(--_scale) + (var(--_scalar) * var(--_overflow-scale)));--_tx: calc(var(--_x) + var(--_px));--_ty: calc(var(--_y) + var(--_py))}media-pane canvas,media-pane video{image-rendering:var(--image-rendering, smooth);position:absolute;left:0;top:0;max-width:none;width:auto;opacity:var(--_opacity);transform-origin:center center;transform:translate3d(var(--_tx),var(--_ty),0) scale(var(--_s))}.media-pane{--background-color: var(--media-background-color);--border-radius: 0}";

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaPane/index.js
  c16(a23, "entry-list");

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaVideo/index.css.js
  var i19 = "media-video{display:block;height:inherit;min-width:0;min-height:0}.media-time-indicator{color:currentColor;font-size:var(--font-size-xs);font-weight:600}.media-scrubber>div,.media-time-indicator>div{display:flex;flex-direction:row;align-items:center}:is(.media-scrubber>div,.media-time-indicator>div) range-input{flex:1}";

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaVideo/index.js
  c16(i19, "entry-list");

  // node_modules/filepond/esm/elements/components/RangeInput/index-svelte.js
  var Lt = A10('<range-input><input type="range"/> <div class="range-input-bar range-input-track"><!></div> <div class="range-input-bar range-input-hover"><!></div> <div class="range-input-bar range-input-progress"><!></div> <div class="range-input-knob"></div> <span class="range-input-title"><!></span></range-input>', 2);
  A9(["input", "pointerdown", "pointerup", "pointermove"]);

  // node_modules/filepond/esm/elements/components/RangeInput/index.css.js
  var r23 = 'range-input{--transition-duration: var(--_150ms);--thumb-size: .5em;--thumb-color: currentColor;--track-color: color-mix(in srgb, currentColor 25%, transparent);--track-size: .1875em;--track-interaction-size: 1.25em;--progress-color: currentColor;display:block;position:relative;opacity:var(--opacity)}range-input input{--br-alignment: calc(var(--track-border-radius) * 1px);appearance:none;pointer-events:all;display:block;width:calc(100% + (var(--thumb-size) * 2) - (var(--br-alignment) * 2));margin-left:calc((var(--thumb-size) * -1) + var(--br-alignment));height:var(--track-interaction-size);cursor:pointer;background:transparent}range-input input::-webkit-slider-thumb{opacity:0}.range-input-bar,.range-input-knob{contain:layout;pointer-events:none}:is(.range-input-bar,.range-input-knob),:is(.range-input-bar,.range-input-knob) div,:is(.range-input-bar,.range-input-knob):before,:is(.range-input-bar,.range-input-knob):after{position:absolute;top:0;left:0;transform-origin:0 0}.range-input-bar{height:var(--track-size);margin-top:calc((var(--track-interaction-size) * .5) - (var(--track-size) * .5))}.range-input-bar element-pane{--background-color: var(--fill);--backdrop-filter: var(--track-backdrop-filter, none);--border-radius: 9999px}.range-input-track{--fill: var(--track-color)}.range-input-progress{--fill: var(--progress-color)}.range-input-hover{transition:opacity var(--transition-duration) ease-out;opacity:0;--fill: var(--progress-color)}.range-input-knob{transform:translate3d(calc((var(--offset) + var(--track-border-radius)) * 1px),0,0);margin-top:calc((var(--track-interaction-size) * .5))}.range-input-knob:after{transform-origin:center center;transition:transform var(--transition-duration) ease-out;content:"";position:absolute;background:var(--thumb-color);border-radius:9999px;width:var(--thumb-size);height:var(--thumb-size);top:calc(var(--thumb-size) * -.5);left:calc(var(--thumb-size) * -.5);transform:scale(0)}.range-input-title{position:absolute;left:0;bottom:calc(100% - var(--track-interaction-size) * .25);transform:translate(var(--title-x));transition:opacity var(--transition-duration) ease-out;opacity:var(--title-reveal);pointer-events:none}range-input:hover .range-input-hover{opacity:.5}range-input input:focus-visible~.range-input-knob:after,range-input:hover .range-input-knob:after{transform:scale(1)}range-input input::-moz-range-thumb{opacity:0}';

  // node_modules/filepond/esm/elements/components/RangeInput/index.js
  c16(r23);

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaImage/index.css.js
  var i20 = "media-image{display:block;height:inherit;min-width:0;min-height:0}media-image-item{position:absolute;inset:0;height:inherit}media-image-item[complete]:last-of-type{position:relative}media-image-item:not([active]):not([poster]){transition:opacity var(--_150ms) var(--_500ms) ease-in;opacity:0}";

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaImage/index.js
  c16(i20, "entry-list");

  // node_modules/filepond/esm/elements/components/TimeIndicator/index.css.js
  var t22 = "time-indicator{white-space:nowrap;font-variant:tabular-nums;letter-spacing:-.5px}";

  // node_modules/filepond/esm/elements/components/TimeIndicator/index.js
  c16(t22, "entry-list");

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaPane/index-svelte.js
  var Mt = A10("<media-pane><!></media-pane>", 2);
  function Bt(J8, a25) {
    C4(a25, true);
    let m19 = er(a25, "mediaWidth", 7, void 0), c25 = er(a25, "mediaHeight", 7, void 0), x16 = er(a25, "mediaVisible", 7, void 0), _13 = er(a25, "mediaLoading", 7, true), M14 = er(a25, "mediaObjectFit", 3, "cover"), A20 = er(a25, "mediaInitialScalar", 3, 1), F14 = er(a25, "mediaInitialOpacity", 3, 1), v19 = er(a25, "mediaAnimateIn", 7, true), y16 = er(a25, "overflowAmount", 3, 10), h22 = er(a25, "enableParallax", 3, true);
    const H10 = { stiffness: 0.1, damping: 0.8, precision: 0.01 }, T18 = new c13(F14(), H10), W7 = new c13(A20(), H10), j16 = we(x8), L12 = we(() => Pf(j16).springOptions), K8 = we(() => Pf(j16).reduceMotion), N13 = x7(), O12 = we(() => N13.currentScale);
    let p25 = ue(null);
    const n22 = new c13(void 0);
    Fn(() => {
      Pf(L12) && Object.assign(n22, Pf(L12));
    });
    const b20 = we(() => ({ instant: Pf(K8) }));
    let B14 = ue(void 0), V5 = ue(void 0);
    const d24 = we(() => !_13() && !!(m19() && c25())), S18 = we(() => Pf(d24) ? m19() / c25() : null), l29 = we(() => n22.current ? n22.current.width : null), s23 = we(() => n22.current ? n22.current.height : null), Q8 = we(() => Pf(d24) ? Pf(l29) * 0.5 - m19() * 0.5 : 0), Z7 = we(() => Pf(d24) ? Pf(s23) * 0.5 - c25() * 0.5 : 0);
    function X4(e22) {
      return Math[e22 === "cover" ? "max" : "min"];
    }
    const Y10 = we(() => Pf(d24) ? X4(M14())(Pf(l29) / m19(), Pf(s23) / c25()) : null), $14 = we(() => Pf(d24) ? h22() ? X4(M14())((Pf(l29) + y16() * 2) / m19(), (Pf(s23) + y16() * 2) / c25()) - Pf(Y10) : 0 : null), D16 = we(() => Pf(d24) && h22() && n22.current ? (n22.current.x + n22.current.width) / (Pf(B14) + n22.current.width) : null), E12 = we(() => Pf(d24) && h22() && n22.current ? (n22.current.y + n22.current.height) / (Pf(V5) + n22.current.height) : null);
    Fn(() => {
      T18.set(x16() ? 1 : F14(), {
        instant: v19() ? Pf(b20).instant : true
      });
    }), Fn(() => {
      W7.set(x16() ? 1 : A20(), {
        instant: v19() ? Pf(b20).instant : true
      });
    });
    function tt2(e22, o32, z12) {
      let C17 = e22, f17 = e22 / z12;
      return f17 > o32 && (f17 = o32, C17 = f17 * z12), {
        x: (e22 - C17) / 2,
        y: (o32 - f17) / 2,
        width: C17,
        height: f17
      };
    }
    const U12 = we(() => Pf(p25) && n22.current ? {
      width: Pf(p25)?.width - n22.current?.width * Pf(O12),
      height: Pf(p25)?.height - n22.current?.height * Pf(O12)
    } : { width: 0, height: 0 }), u23 = we(() => Pf(d24) ? M14() === "contain" ? tt2(Pf(l29), Pf(s23), Pf(S18)) : n14(0, 0, Pf(l29), Pf(s23)) : null), g12 = we(() => Pf(u23) ? {
      t: Pf(u23).y,
      r: Pf(u23).x + Pf(U12).width,
      b: Pf(u23).y + Pf(U12).height,
      l: Pf(u23).x
    } : null), et2 = we(() => Pf(S18) ? Pf(S18).toFixed(3) : "auto");
    function it(e22) {
      const o32 = l19(e22);
      !o32.width || !o32.height || nt(o32);
    }
    function nt(e22) {
      X(p25, { ...e22 }), n22.set(B7(e22, 1 / Pf(O12)), Pf(b20));
    }
    var w17 = Mt();
    let q12;
    var at2 = T4(w17);
    l20(at2, () => a25.children, () => ({
      onInitMedia: () => {
        _13(true);
      },
      onLoadMedia: (e22) => {
        m19(e22.width), c25(e22.height), _13(false);
      },
      onRenderMedia: (e22) => {
        const { instant: o32 = false } = e22 || {};
        v19(!o32), x16(true);
      }
    })), d11(w17, () => P6({ onmeasure: it })), gn(() => q12 = e8(w17, "", q12, {
      "--_aspect-ratio": Pf(et2),
      "--_x": `${Pf(Q8)}px`,
      "--_y": `${Pf(Z7)}px`,
      "--_scale": Pf(Y10),
      "--_opacity": T18.current,
      "--_scalar": W7.current,
      "--_pan-x": Pf(D16) === null ? 0 : -1 + Pf(D16) * 2,
      "--_pan-y": Pf(E12) === null ? 0 : -1 + Pf(E12) * 2,
      "--_overflow-amount": `${h22() ? y16() : 0}px`,
      "--_overflow-scale": Pf($14),
      "--_mask-top": `${Pf(g12)?.t ?? 0}px`,
      "--_mask-right": `${Pf(g12)?.r ?? 0}px`,
      "--_mask-bottom": `${Pf(g12)?.b ?? 0}px`,
      "--_mask-left": `${Pf(g12)?.l ?? 0}px`
    })), w10("innerWidth", (e22) => X(B14, e22)), w10("innerHeight", (e22) => X(V5, e22)), $4(J8, w17), O4();
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaVideo/index-svelte.js
  var Ce = A10('<video playsinline=""><!></video>', 2);
  var Ue = A10("<media-video><!></media-video>", 2);

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaImage/components/BitmapRendererCache.js
  var t23 = /* @__PURE__ */ new WeakMap();
  function c24(e22, a25) {
    t23.set(e22, a25);
  }
  function n21(e22) {
    return t23.get(e22);
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaImage/components/BitmapRenderer-svelte.js
  var me = A10('<canvas width="0" height="0"></canvas>');
  function xe(O12, t24) {
    C4(t24, true);
    let R12 = er(t24, "taskIgnoreSoftFailure", 3, false), u23 = er(t24, "maximumPixels", 3, 1024 * 1024), T18 = er(t24, "resizeQuality", 3, "medium"), W7 = er(t24, "workersURL", 3, void 0), j16 = er(t24, "oninit", 3, void 0), y16 = er(t24, "onload", 3, void 0), P15 = er(t24, "onrender", 3, void 0), S18 = er(t24, "onerror", 3, void 0);
    const Q8 = () => t20(t24.file), b20 = () => t24.file.type !== "image/svg+xml", { size: l29, canvas: h22 } = n21(t24.file) ?? {};
    let i21 = l29?.width, a25 = l29?.height, x16 = ue(!!l29), C17 = ue(!!l29), g12 = ue(!!h22), c25 = ue(false);
    Fn(() => {
      Pf(c25) && P15()?.({ didRestore: !!h22 });
    });
    const { pushTask: L12, abortTask: _13 } = x8();
    let d24 = ue(void 0), r24 = ue(void 0);
    const q12 = we(() => !!Pf(r24)), p25 = we(() => Pf(q12) && !Pf(x16)), H10 = we(() => Pf(q12) && Pf(C17) && !Pf(g12));
    async function E12(I18, { signal: f17 }) {
      X(g12, true);
      try {
        const o32 = await K6(
          B11(W7(), r21),
          [
            t24.file,
            null,
            {
              resizeWidth: i21,
              resizeHeight: a25,
              resizeQuality: T18(),
              imageOrientation: "from-image"
            }
          ],
          { signal: f17 }
        );
        f17.throwIfAborted(), await u3(), Pf(r24).width = i21, Pf(r24).height = a25, Pf(r24).getContext("bitmaprenderer")?.transferFromImageBitmap(o32), c24(t24.file, { size: { width: i21, height: a25 }, canvas: Pf(r24) }), X(c25, true);
      } catch (o32) {
        f17.throwIfAborted(), S18()?.(o32);
      }
    }
    async function G10() {
      X(g12, true), await u3(), X(d24, new Image()), Pf(d24).src = Q8(), await Pf(d24).decode(), Pf(r24).width = i21, Pf(r24).height = a25, Pf(r24).getContext("2d")?.drawImage(Pf(d24), 0, 0, i21, a25), c24(t24.file, { size: { width: i21, height: a25 }, canvas: Pf(r24) }), X(c25, true);
    }
    const F14 = K() || !b20() ? G10 : E12;
    async function M14(I18, { signal: f17 }) {
      X(x16, true);
      let o32;
      try {
        o32 = await y14(t24.file);
      } catch (B14) {
        throw f17.throwIfAborted(), S18()?.(B14), B14;
      }
      f17.throwIfAborted();
      let w17 = 1;
      const A20 = o32.width * o32.height;
      u23() && (A20 > u23() || !b20()) && (w17 = Math.sqrt(u23()) / Math.sqrt(A20)), i21 = Math.floor(o32.width * w17), a25 = Math.floor(o32.height * w17), y16()?.({ width: i21, height: a25 }), Pf(r24).width = i21, Pf(r24).height = a25, c24(t24.file, { size: { width: i21, height: a25 }, canvas: null }), X(C17, true);
    }
    Fn(() => {
      Pf(p25) && L12(t24.taskId, M14, { parallel: 1, ignoreSoftFailure: R12() });
    }), Fn(() => {
      Pf(H10) && L12(t24.taskId, F14, { parallel: 1, ignoreSoftFailure: R12() });
    }), c10(() => {
      j16()?.({ willRestore: !!h22 }), l29 && (y16()?.({ width: i21, height: a25 }), h22 && (Pf(r24).replaceWith(h22), X(c25, true)));
    }), l11(() => {
      _13(t24.taskId, M14), _13(t24.taskId, F14), Pf(d24) && URL.revokeObjectURL(Pf(d24).src);
    });
    var U12 = me();
    Y4(U12, (I18) => X(r24, I18), () => Pf(r24)), $4(O12, U12), O4();
  }

  // node_modules/filepond/esm/elements/FilePondEntryList/components/MediaImage/index-svelte.js
  var Me = A10("<media-image-item><!></media-image-item>", 2);
  var Re2 = A10("<media-image></media-image>", 2);
  function We2(V5, l29) {
    C4(l29, true);
    let I18 = er(l29, "class", 3, void 0), q12 = er(l29, "maximumPixels", 3, void 0), U12 = er(l29, "resizeQuality", 3, void 0), G10 = er(l29, "objectFit", 3, void 0), H10 = er(l29, "overflowAmount", 3, void 0), J8 = er(l29, "enableParallax", 3, void 0);
    const { setEntryExtensionState: w17, getEntryExtensionState: K8 } = x8(), g12 = C15(), y16 = we(() => g12.current.file), N13 = we(() => K8(g12.current)), m19 = we(() => Pf(N13)?.poster);
    let f17 = ue(null);
    Fn(() => {
      x(Pf(y16)) ? D10(
        // don't want to re-run when currentFile is assigned
        Hf(() => Pf(f17)?.file),
        Pf(
          // newly updated file
          y16
        )
      ).then((t24) => {
        t24 || X(f17, {
          file: Pf(y16),
          isError: false,
          isComplete: false,
          isPoster: false
        });
      }).catch(E12) : Pf(m19) && (c2(Pf(m19)) && x(Pf(m19)) ? X(f17, {
        file: Pf(m19),
        isComplete: false,
        isPoster: true,
        isError: false
      }) : A2(Pf(m19)) && fetch(Pf(m19)).then((t24) => {
        if (!t24.ok)
          throw new Error("Failed to load poster");
        return t24.blob();
      }).then((t24) => {
        if (!x(t24))
          throw new Error("Poster is not an image");
        return {
          file: t24,
          isError: false,
          isComplete: false,
          isPoster: true
        };
      }).then((t24) => {
        X(f17, t24);
      }).catch(E12));
    });
    let a25 = ue([]);
    Fn(() => {
      Pf(f17) && Hf(() => {
        X(a25, y([Pf(a25).at(-1), Pf(f17)]).sort((t24, r24) => t24.isPoster && !r24.isPoster ? -1 : r24.isPoster && !t24.isPoster ? 1 : 0));
      });
    });
    function W7(t24) {
      X(a25, Pf(a25).map((r24) => r24.file === t24 ? { ...r24, isComplete: true } : r24));
    }
    function X4(t24, r24) {
      X(a25, Pf(a25).map((i21) => i21.file === t24 ? { ...i21, isError: r24 } : i21)), Pf(a25).every((i21) => i21.isError) && E12(r24);
    }
    const A20 = we(() => Pf(a25).map(({ file: t24, isPoster: r24, isComplete: i21, isError: n22 }, P15, x16) => ({
      // use file as draw key
      key: t24,
      // file object
      file: t24,
      // previous file was a poster, if this is true we instantly replace the previous image
      replacesPoster: !!Pf(a25)[P15 - 1]?.isPoster,
      // always make last file active
      active: P15 === x16.length - 1 ? "" : void 0,
      // did draw this file to bitmap
      complete: i21 ? "" : void 0,
      // is this a poster
      poster: r24 ? "" : void 0,
      // error state
      error: n22 || void 0
    })));
    function E12(t24) {
      w17(g12.current, {
        status: {
          type: e16.Error,
          code: "MEDIA_LOAD_ERROR",
          values: { error: t24, fileMainType: "fileMainTypeImage" }
        }
      }), X(k10, true);
    }
    let k10 = ue(false), L12 = ue(false), O12 = ue(false), S18 = ue(false);
    Fn(() => {
      const t24 = {
        isCached: Pf(S18),
        isReady: Pf(L12),
        isVisible: Pf(O12)
      };
      Hf(() => {
        w17(g12.current, { media: t24 });
      });
    });
    var j16 = P5(), Y10 = h9(j16);
    {
      var Z7 = (t24) => {
        var r24 = Re2();
        Te2(r24, 21, () => Pf(A20), ({ key: i21, file: n22, active: P15, complete: x16, poster: v19, replacesPoster: z12 }) => i21, (i21, n22, P15, x16) => {
          let v19 = () => Pf(n22).file, z12 = () => Pf(n22).active, $14 = () => Pf(n22).complete, ee2 = () => Pf(n22).poster, Q8 = () => Pf(n22).replacesPoster;
          var u23 = Me();
          gn(() => Ut(u23, "active", z12())), gn(() => Ut(u23, "complete", $14())), gn(() => Ut(u23, "poster", ee2()));
          var te3 = T4(u23);
          {
            const re3 = (ae2, _13) => {
              let ne = () => (_13?.()).onInitMedia, le = () => (_13?.()).onLoadMedia, se = () => (_13?.()).onRenderMedia;
              xe(ae2, {
                get file() {
                  return v19();
                },
                get resizeQuality() {
                  return U12();
                },
                get maximumPixels() {
                  return q12();
                },
                get taskId() {
                  return g12.current.id;
                },
                oninit: ({ willRestore: s23 }) => {
                  X(S18, s23, true), ne()();
                },
                onload: (s23) => {
                  X(L12, true), W7(v19()), le()(s23);
                },
                onrender: ({ didRestore: s23 }) => {
                  X(O12, true), se()({ instant: s23 });
                },
                onerror: (s23) => {
                  X4(v19(), s23);
                }
              });
            };
            let ie = we(() => Q8() ? 1 : 0), oe5 = we(() => Q8() || Pf(A20).length > 1 ? 1 : 0);
            Bt(te3, {
              get enableParallax() {
                return J8();
              },
              get overflowAmount() {
                return H10();
              },
              get mediaObjectFit() {
                return G10();
              },
              get mediaInitialOpacity() {
                return Pf(ie);
              },
              get mediaInitialScalar() {
                return Pf(oe5);
              },
              children: re3,
              $$slots: { default: true }
            });
          }
          gn(() => p11(u23, 1, L4(I18()))), $4(i21, u23);
        }), gn(() => p11(r24, 1, L4(I18()))), $4(t24, r24);
      };
      p10(Y10, (t24) => {
        Pf(k10) || t24(Z7);
      });
    }
    $4(V5, j16), O4();
  }

  // node_modules/filepond/esm/elements/components/TimeIndicator/index-svelte.js
  var L10 = A10("<time-indicator><time> </time> / <time> </time></time-indicator>", 2);

  // node_modules/filepond/esm/templates/entry-list/media.js
  function V4(e22) {
    const { action: t24 = "editMedia", part: n22 } = e22 ?? {};
    return {
      key: "button-media-edit",
      component: Ut2,
      props: ({ id: i21, entry: r24 }, { updateEntryState: o32 }) => ({
        buttonPart: C10("media-button", n22),
        states: [
          {
            // waiting for transform
            codes: [
              "TRANSFORM_IDLE",
              "TRANSFORM_CANCEL",
              "TRANSFORM_COMPLETE",
              "TRANSFORM_BUSY",
              "TRANSFORM_ERROR"
            ],
            button: Y8("button-transform-activate", {
              icon: "mediaEdit",
              disabled: v13(r24, [
                "STORE_QUEUED",
                "STORE_BUSY",
                "TRANSFORM_BUSY"
              ]),
              onclick: () => o32?.(i21, { [t24]: true })
            })
          },
          {
            codes: ["TRANSFORM_PREPARE"],
            progress: true,
            button: Y8("button-transform-abort", {
              icon: "abort",
              disabled: v13(r24, [
                "STORE_QUEUED",
                "STORE_BUSY",
                "TRANSFORM_BUSY",
                "TRANSFORM_ERROR"
              ]),
              onclick: () => o32(i21, {
                [t24]: null
              })
            })
          }
        ]
      })
    };
  }
  function L11(e22) {
    const { action: t24 = "editMedia", part: n22 } = e22 ?? {};
    return Y8("button-media-reset", {
      props: ({ id: i21, entry: r24 }, { updateEntryState: o32 }) => ({
        part: C10("media-button", n22),
        disabled: v13(r24, [
          "STORE_QUEUED",
          "STORE_BUSY",
          "TRANSFORM_PREPARE",
          "TRANSFORM_BUSY"
        ]) || !B9(r24, t24)?.input,
        icon: "mediaReset",
        label: "reset",
        title: "reset",
        onclick: () => o32?.(i21, { [t24]: false })
      })
    });
  }
  function h21(e22) {
    return {
      key: e22,
      component: Y5,
      data: (t24) => t24 ? { ...t24, ...f16(t24) } : {},
      spring: ({ visualRect: t24, media: n22 }) => ({
        opacity: {
          instant: n22?.isCached,
          value: t24?.height > 0 ? 1 : 0,
          config: {
            stiffness: 0.1,
            damping: 0.85,
            precision: 0.1
          }
        }
      }),
      props: ({ visualRect: t24, opacity: n22 }) => ({
        part: "media-pane",
        class: "media-pane",
        width: t24.width,
        height: t24.height,
        opacity: n22
      })
    };
  }
  function Y9(e22) {
    const { objectFit: t24 = void 0 } = e22 ?? {};
    return J5({
      key: "entry-image-spring",
      props: {
        class: "entry-media",
        part: "entry-media",
        // propagate visualRect
        beforeRenderChildren: s13
      },
      children: [
        {
          key: "entry-image",
          component: We2,
          data: false,
          props: e22
        },
        {
          if: {
            test: () => t24 === "contain",
            then: h21("entry-image-pane")
          }
        },
        L7({
          key: "entry-image-overlay",
          class: "media-overlay",
          part: "media-overlay"
        })
      ]
    });
  }
  function f16({ entry: e22 }) {
    const { media: t24, video: n22 } = e22.extensionState.EntryListView || {};
    return {
      media: t24,
      video: n22
    };
  }
  function k9(e22) {
    const { key: t24, part: n22 } = e22 || {};
    return t6(
      J5({
        key: t24,
        props: {
          subtag: "element-stack",
          class: "media-control",
          part: C10("media-control", n22),
          // pass visualRect to children
          beforeRenderChildren: s13
        },
        children: [
          L7({
            key: "media-control-background",
            class: "media-control-pane"
          })
        ]
      })
    );
  }
  function M13(e22) {
    const { key: t24 = "media-controls", justifyContent: n22 } = e22 || {}, i21 = "entry-media-controls" + (n22 ? ` justify-content-${n22}` : "");
    return t6({
      if: {
        test: ({ entry: r24 }) => {
          const { media: o32 } = f16({ entry: r24 });
          return o32 && o32.isReady;
        },
        then: {
          key: t24,
          tag: "element-stack",
          data: (r24 = b) => ({ ...r24, ...f16(r24) }),
          attrs: (r24) => {
            const { media: o32, video: s23 } = r24;
            return {
              class: i21,
              part: "media-controls",
              "data-media-is-visible": U5(o32?.isVisible),
              "data-media-is-playing": U5(s23?.isPlaying)
            };
          }
        }
      }
    });
  }
  var $13 = b15("image");
  function T17(e22) {
    const { enableEdit: t24 = true, enableReset: n22 = true, justifyControls: i21 = "end" } = e22 ?? {}, r24 = t24 || n22, o32 = [
      n22 && k9({ part: "media-control-button-reset" }).append(
        L11({ part: "media-button-reset" })
      ),
      t24 && k9({ part: "media-control-button-edit" }).append(
        V4({ part: "media-button-edit" })
      )
    ];
    return i21 === "start" && o32.reverse(), r24 ? z9("editMedia").append(...o32) : false;
  }
  function ge2(e22, t24) {
    const {
      enableEdit: n22 = true,
      enableReset: i21 = true,
      justifyControls: r24 = "end",
      ...o32
    } = t24 ?? {}, s23 = r24, d24 = T17(t24);
    return t6(e22).find("entry").append(
      q9((l29) => $13(l29) || j10(l29, "poster")).append(
        Y9(o32),
        d24 && z9("editMedia").append(
          M13({ justifyContent: s23 }).append(d24)
        )
      )
    ), e22;
  }

  // node_modules/@cropper/utils/dist/utils.esm.raw.js
  var IS_BROWSER = typeof window !== "undefined" && typeof window.document !== "undefined";
  var WINDOW = IS_BROWSER ? window : {};
  var IS_TOUCH_DEVICE = IS_BROWSER ? "ontouchstart" in WINDOW.document.documentElement : false;
  var HAS_POINTER_EVENT = IS_BROWSER ? "PointerEvent" in WINDOW : false;
  var NAMESPACE = "cropper";
  var CROPPER_CANVAS = `${NAMESPACE}-canvas`;
  var CROPPER_CROSSHAIR = `${NAMESPACE}-crosshair`;
  var CROPPER_GIRD = `${NAMESPACE}-grid`;
  var CROPPER_HANDLE = `${NAMESPACE}-handle`;
  var CROPPER_IMAGE = `${NAMESPACE}-image`;
  var CROPPER_SELECTION = `${NAMESPACE}-selection`;
  var CROPPER_SHADE = `${NAMESPACE}-shade`;
  var CROPPER_VIEWER = `${NAMESPACE}-viewer`;
  var ACTION_SELECT = "select";
  var ACTION_MOVE = "move";
  var ACTION_SCALE = "scale";
  var ACTION_ROTATE = "rotate";
  var ACTION_TRANSFORM = "transform";
  var ACTION_NONE = "none";
  var ACTION_RESIZE_NORTH = "n-resize";
  var ACTION_RESIZE_EAST = "e-resize";
  var ACTION_RESIZE_SOUTH = "s-resize";
  var ACTION_RESIZE_WEST = "w-resize";
  var ACTION_RESIZE_NORTHEAST = "ne-resize";
  var ACTION_RESIZE_NORTHWEST = "nw-resize";
  var ACTION_RESIZE_SOUTHEAST = "se-resize";
  var ACTION_RESIZE_SOUTHWEST = "sw-resize";
  var ATTRIBUTE_ACTION = "action";
  var EVENT_TOUCH_END = IS_TOUCH_DEVICE ? "touchend touchcancel" : "mouseup";
  var EVENT_TOUCH_MOVE = IS_TOUCH_DEVICE ? "touchmove" : "mousemove";
  var EVENT_TOUCH_START = IS_TOUCH_DEVICE ? "touchstart" : "mousedown";
  var EVENT_POINTER_DOWN = HAS_POINTER_EVENT ? "pointerdown" : EVENT_TOUCH_START;
  var EVENT_POINTER_MOVE = HAS_POINTER_EVENT ? "pointermove" : EVENT_TOUCH_MOVE;
  var EVENT_POINTER_UP = HAS_POINTER_EVENT ? "pointerup pointercancel" : EVENT_TOUCH_END;
  var EVENT_ERROR = "error";
  var EVENT_KEYDOWN = "keydown";
  var EVENT_LOAD = "load";
  var EVENT_RESIZE = "resize";
  var EVENT_WHEEL = "wheel";
  var EVENT_ACTION = "action";
  var EVENT_ACTION_END = "actionend";
  var EVENT_ACTION_MOVE = "actionmove";
  var EVENT_ACTION_START = "actionstart";
  var EVENT_CHANGE = "change";
  var EVENT_TRANSFORM = "transform";
  var OBJECT_FIT_CONTAIN = "contain";
  var OBJECT_FIT_COVER = "cover";
  var OBJECT_FIT_FILL = "fill";
  var OBJECT_FIT_NONE = "none";
  var OBJECT_FIT_SCALE_DOWN = "scale-down";
  function isString(value) {
    return typeof value === "string";
  }
  var isNaN = Number.isNaN || WINDOW.isNaN;
  function isNumber(value) {
    return typeof value === "number" && !isNaN(value);
  }
  function isPositiveNumber(value) {
    return isNumber(value) && value > 0 && value < Infinity;
  }
  function isUndefined(value) {
    return typeof value === "undefined";
  }
  function isObject(value) {
    return typeof value === "object" && value !== null;
  }
  var { hasOwnProperty } = Object.prototype;
  function isPlainObject(value) {
    if (!isObject(value)) {
      return false;
    }
    try {
      const { constructor } = value;
      const { prototype } = constructor;
      return constructor && prototype && hasOwnProperty.call(prototype, "isPrototypeOf");
    } catch (error) {
      return false;
    }
  }
  function isFunction(value) {
    return typeof value === "function";
  }
  function isElement(node) {
    return typeof node === "object" && node !== null && node.nodeType === 1;
  }
  var REGEXP_CAMEL_CASE = /([a-z\d])([A-Z])/g;
  function toKebabCase(value) {
    return String(value).replace(REGEXP_CAMEL_CASE, "$1-$2").toLowerCase();
  }
  var REGEXP_KEBAB_CASE = /-[A-z\d]/g;
  function toCamelCase(value) {
    return value.replace(REGEXP_KEBAB_CASE, (substring) => substring.slice(1).toUpperCase());
  }
  var REGEXP_SPACES = /\s\s*/;
  function off(target, types, listener, options) {
    types.trim().split(REGEXP_SPACES).forEach((type) => {
      target.removeEventListener(type, listener, options);
    });
  }
  function on2(target, types, listener, options) {
    types.trim().split(REGEXP_SPACES).forEach((type) => {
      target.addEventListener(type, listener, options);
    });
  }
  function once(target, types, listener, options) {
    on2(target, types, listener, Object.assign(Object.assign({}, options), { once: true }));
  }
  var defaultEventOptions = {
    bubbles: true,
    cancelable: true,
    composed: true
  };
  function emit(target, type, detail, options) {
    return target.dispatchEvent(new CustomEvent(type, Object.assign(Object.assign(Object.assign({}, defaultEventOptions), { detail }), options)));
  }
  function getComposedPathTarget(event) {
    if (typeof event.composedPath === "function") {
      const path = event.composedPath();
      return path.find(isElement) || event.target;
    }
    return event.target;
  }
  var resolvedPromise = Promise.resolve();
  function nextTick(context, callback) {
    return callback ? resolvedPromise.then(context ? callback.bind(context) : callback) : resolvedPromise;
  }
  function getRootDocument(element) {
    const rootNode = element.getRootNode();
    switch (rootNode.nodeType) {
      case 1:
        return rootNode.ownerDocument;
      case 9:
        return rootNode;
      case 11:
        return rootNode;
    }
    return null;
  }
  function getOffset(element) {
    const { documentElement } = element.ownerDocument;
    const box = element.getBoundingClientRect();
    return {
      left: box.left + (WINDOW.pageXOffset - documentElement.clientLeft),
      top: box.top + (WINDOW.pageYOffset - documentElement.clientTop)
    };
  }
  var REGEXP_ANGLE_UNIT = /deg|g?rad|turn$/i;
  function toAngleInRadian(angle) {
    const value = parseFloat(angle) || 0;
    if (value !== 0) {
      const [unit = "rad"] = String(angle).match(REGEXP_ANGLE_UNIT) || [];
      switch (unit.toLowerCase()) {
        case "deg":
          return value / 360 * (Math.PI * 2);
        case "grad":
          return value / 400 * (Math.PI * 2);
        case "turn":
          return value * (Math.PI * 2);
      }
    }
    return value;
  }
  var REGEXP_INSET_LENGTH = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:px)?$/i;
  var REGEXP_INSET_PERCENTAGE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?%$/i;
  function splitInsetValue(value) {
    const tokens = [];
    let depth = 0;
    let token = "";
    String(value).split("").forEach((char) => {
      if (char === "(") {
        depth += 1;
      } else if (char === ")") {
        depth = Math.max(0, depth - 1);
      }
      if (depth === 0 && /\s/.test(char)) {
        if (token) {
          tokens.push(token);
          token = "";
        }
      } else {
        token += char;
      }
    });
    if (token) {
      tokens.push(token);
    }
    return tokens;
  }
  function toInsetValues(value, width, height, resolve) {
    const tokens = splitInsetValue(value);
    if (tokens.length === 0 || tokens.length > 4) {
      return [null, null, null, null];
    }
    const [top, right = top, bottom = top, left = right] = tokens;
    return [top, right, bottom, left].map((token, index) => {
      const horizontal = index % 2 === 1;
      if (REGEXP_INSET_LENGTH.test(token)) {
        return parseFloat(token);
      }
      if (REGEXP_INSET_PERCENTAGE.test(token)) {
        return parseFloat(token) / 100 * (horizontal ? width : height);
      }
      if (token.toLowerCase() === "auto" || !isFunction(resolve)) {
        return null;
      }
      const result = resolve(token, horizontal);
      return isNumber(result) ? result : null;
    });
  }
  function exceedsInset(distances, maxInset, minInset, container, containerRect) {
    const resolve = (token, horizontal) => {
      const property = horizontal ? "left" : "top";
      const probe = container.ownerDocument.createElement("div");
      probe.style.cssText = "position: absolute; visibility: hidden; pointer-events: none;";
      probe.style.setProperty(property, token);
      if (!probe.style.getPropertyValue(property)) {
        return null;
      }
      container.appendChild(probe);
      const rect = probe.getBoundingClientRect();
      const result = horizontal ? rect.left - containerRect.left - container.clientLeft : rect.top - containerRect.top - container.clientTop;
      container.removeChild(probe);
      return result;
    };
    const { width, height } = containerRect;
    const maxInsets = toInsetValues(maxInset, width, height, resolve);
    const minInsets = toInsetValues(minInset, width, height, resolve);
    const tolerance = 1e-3;
    return distances.some((distance, index) => {
      const max = maxInsets[index];
      const min = minInsets[index];
      return max !== null && distance > max + tolerance || min !== null && distance < min - tolerance;
    });
  }
  var SIZE_ADJUSTMENT_TYPE_CONTAIN = "contain";
  var SIZE_ADJUSTMENT_TYPE_COVER = "cover";
  function getAdjustedSizes(data, type = SIZE_ADJUSTMENT_TYPE_CONTAIN) {
    const { aspectRatio } = data;
    let { width, height } = data;
    const isValidWidth = isPositiveNumber(width);
    const isValidHeight = isPositiveNumber(height);
    if (isValidWidth && isValidHeight) {
      const adjustedWidth = height * aspectRatio;
      if (type === SIZE_ADJUSTMENT_TYPE_CONTAIN && adjustedWidth > width || type === SIZE_ADJUSTMENT_TYPE_COVER && adjustedWidth < width) {
        height = width / aspectRatio;
      } else {
        width = height * aspectRatio;
      }
    } else if (isValidWidth) {
      height = width / aspectRatio;
    } else if (isValidHeight) {
      width = height * aspectRatio;
    }
    return {
      width,
      height
    };
  }
  function multiplyMatrices(matrix, ...args) {
    if (args.length === 0) {
      return matrix;
    }
    const [a1, b1, c1, d1, e1, f1] = matrix;
    const [a25, b22, c25, d24, e22, f22] = args[0];
    matrix = [
      a1 * a25 + c1 * b22,
      b1 * a25 + d1 * b22,
      a1 * c25 + c1 * d24,
      b1 * c25 + d1 * d24,
      a1 * e22 + c1 * f22 + e1,
      b1 * e22 + d1 * f22 + f1
    ];
    return multiplyMatrices(matrix, ...args.slice(1));
  }

  // node_modules/@cropper/element/dist/element.esm.raw.js
  var style = `:host([hidden]){display:none!important}`;
  var REGEXP_SUFFIX = /left|top|width|height/i;
  var DEFAULT_SHADOW_ROOT_MODE = "open";
  var shadowRoots = /* @__PURE__ */ new WeakMap();
  var styleSheets = /* @__PURE__ */ new WeakMap();
  var tagNames = /* @__PURE__ */ new Map();
  var supportsAdoptedStyleSheets = Boolean(WINDOW.document && Array.isArray(WINDOW.document.adoptedStyleSheets) && WINDOW.CSSStyleSheet && "replaceSync" in WINDOW.CSSStyleSheet.prototype);
  var CropperElement = class extends HTMLElement {
    get $sharedStyle() {
      return `${this.themeColor ? `:host{--theme-color: ${this.themeColor};}` : ""}${style}`;
    }
    constructor() {
      var _a, _b;
      super();
      this.shadowRootMode = DEFAULT_SHADOW_ROOT_MODE;
      this.slottable = true;
      const name = (_b = (_a = Object.getPrototypeOf(this)) === null || _a === void 0 ? void 0 : _a.constructor) === null || _b === void 0 ? void 0 : _b.$name;
      if (name) {
        tagNames.set(name, this.tagName.toLowerCase());
      }
    }
    static get observedAttributes() {
      return [
        "shadow-root-mode",
        "slottable",
        "theme-color"
      ];
    }
    // Convert attribute to property
    attributeChangedCallback(name, oldValue, newValue) {
      if (Object.is(newValue, oldValue)) {
        return;
      }
      const propertyName = toCamelCase(name);
      const oldPropertyValue = this[propertyName];
      let newPropertyValue = newValue;
      switch (typeof oldPropertyValue) {
        case "boolean":
          newPropertyValue = newValue !== null && newValue !== "false";
          break;
        case "number":
          newPropertyValue = Number(newValue);
          break;
      }
      this[propertyName] = newPropertyValue;
      switch (name) {
        case "theme-color": {
          const styleSheet = styleSheets.get(this);
          const styles = this.$sharedStyle;
          if (styleSheet && styles) {
            if (supportsAdoptedStyleSheets) {
              styleSheet.replaceSync(styles);
            } else {
              styleSheet.textContent = styles;
            }
          }
          break;
        }
      }
    }
    // Convert property to attribute
    $propertyChangedCallback(name, oldValue, newValue) {
      if (Object.is(newValue, oldValue)) {
        return;
      }
      name = toKebabCase(name);
      switch (typeof newValue) {
        case "boolean":
          if (newValue === true) {
            if (!this.hasAttribute(name)) {
              this.setAttribute(name, "");
            }
          } else {
            this.removeAttribute(name);
          }
          break;
        case "number":
          if (isNaN(newValue)) {
            newValue = "";
          } else {
            newValue = String(newValue);
          }
        // Fall through
        // case 'string':
        // eslint-disable-next-line no-fallthrough
        default:
          if (newValue) {
            if (this.getAttribute(name) !== newValue) {
              this.setAttribute(name, newValue);
            }
          } else {
            this.removeAttribute(name);
          }
      }
    }
    connectedCallback() {
      Object.getPrototypeOf(this).constructor.observedAttributes.forEach((attribute) => {
        const property = toCamelCase(attribute);
        let value = this[property];
        if (!isUndefined(value)) {
          this.$propertyChangedCallback(property, void 0, value);
        }
        Object.defineProperty(this, property, {
          enumerable: true,
          configurable: true,
          get() {
            return value;
          },
          set(newValue) {
            const oldValue = value;
            value = newValue;
            this.$propertyChangedCallback(property, oldValue, newValue);
          }
        });
      });
      const shadow = this.shadowRoot || this.attachShadow({
        mode: this.shadowRootMode || DEFAULT_SHADOW_ROOT_MODE
      });
      shadowRoots.set(this, shadow);
      styleSheets.set(this, this.$addStyles(this.$sharedStyle));
      if (this.$style) {
        this.$addStyles(this.$style);
      }
      if (this.$template) {
        const template = document.createElement("template");
        template.innerHTML = this.$template;
        shadow.appendChild(template.content);
      }
      if (this.slottable) {
        const slot = document.createElement("slot");
        shadow.appendChild(slot);
      }
    }
    disconnectedCallback() {
      if (styleSheets.has(this)) {
        styleSheets.delete(this);
      }
      if (shadowRoots.has(this)) {
        shadowRoots.delete(this);
      }
    }
    // eslint-disable-next-line class-methods-use-this
    $getTagNameOf(name) {
      var _a;
      return (_a = tagNames.get(name)) !== null && _a !== void 0 ? _a : name;
    }
    $setStyles(properties) {
      Object.keys(properties).forEach((property) => {
        let value = properties[property];
        if (isNumber(value)) {
          if (value !== 0 && REGEXP_SUFFIX.test(property)) {
            value = `${value}px`;
          } else {
            value = String(value);
          }
        }
        this.style[property] = value;
      });
      return this;
    }
    /**
     * Outputs the shadow root of the element.
     * @returns {ShadowRoot} Returns the shadow root.
     */
    $getShadowRoot() {
      return this.shadowRoot || shadowRoots.get(this);
    }
    /**
     * Adds styles to the shadow root.
     * @param {string} styles The styles to add.
     * @returns {CSSStyleSheet|HTMLStyleElement} Returns the generated style sheet.
     */
    $addStyles(styles) {
      let styleSheet;
      const shadow = this.$getShadowRoot();
      if (supportsAdoptedStyleSheets) {
        styleSheet = new CSSStyleSheet();
        styleSheet.replaceSync(styles);
        shadow.adoptedStyleSheets = shadow.adoptedStyleSheets.concat(styleSheet);
      } else {
        styleSheet = document.createElement("style");
        styleSheet.textContent = styles;
        shadow.appendChild(styleSheet);
      }
      return styleSheet;
    }
    /**
     * Dispatches an event at the element.
     * @param {string} type The name of the event.
     * @param {*} [detail] The data passed when initializing the event.
     * @param {CustomEventInit} [options] The other event options.
     * @returns {boolean} Returns the result value.
     */
    $emit(type, detail, options) {
      return emit(this, type, detail, options);
    }
    /**
     * Defers the callback to be executed after the next DOM update cycle.
     * @param {Function} [callback] The callback to execute after the next DOM update cycle.
     * @returns {Promise} A promise that resolves to nothing.
     */
    $nextTick(callback) {
      return nextTick(this, callback);
    }
    /**
     * Defines the constructor as a new custom element.
     * {@link https://developer.mozilla.org/en-US/docs/Web/API/CustomElementRegistry/define}
     * @param {string|object} [name] The element name.
     * @param {object} [options] The element definition options.
     */
    static $define(name, options) {
      if (isObject(name)) {
        options = name;
        name = "";
      }
      if (!name) {
        name = this.$name || this.name;
      }
      name = toKebabCase(name);
      if (IS_BROWSER && WINDOW.customElements && !WINDOW.customElements.get(name)) {
        customElements.define(name, this, options);
      }
    }
  };
  CropperElement.$version = "2.3.1";

  // node_modules/@cropper/element-canvas/dist/element-canvas.esm.raw.js
  var style2 = `:host{display:block;min-height:100px;min-width:200px;overflow:hidden;position:relative;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;-moz-user-select:none;user-select:none}:host([background]){background-color:#fff;background-image:repeating-linear-gradient(45deg,#ccc 25%,transparent 0,transparent 75%,#ccc 0,#ccc),repeating-linear-gradient(45deg,#ccc 25%,transparent 0,transparent 75%,#ccc 0,#ccc);background-image:repeating-conic-gradient(#ccc 0 25%,#fff 0 50%);background-position:0 0,.5rem .5rem;background-size:1rem 1rem}:host([disabled]){pointer-events:none}:host([disabled]):after{bottom:0;content:"";cursor:not-allowed;display:block;left:0;pointer-events:none;position:absolute;right:0;top:0}`;
  var CropperCanvas = class extends CropperElement {
    constructor() {
      super(...arguments);
      this.$onPointerDown = null;
      this.$onPointerMove = null;
      this.$onPointerUp = null;
      this.$onWheel = null;
      this.$wheeling = false;
      this.$pointers = /* @__PURE__ */ new Map();
      this.$style = style2;
      this.$action = ACTION_NONE;
      this.background = false;
      this.disabled = false;
      this.scaleStep = 0.1;
      this.themeColor = "#39f";
    }
    static get observedAttributes() {
      return super.observedAttributes.concat([
        "background",
        "disabled",
        "scale-step"
      ]);
    }
    connectedCallback() {
      super.connectedCallback();
      if (!this.disabled) {
        this.$bind();
      }
    }
    disconnectedCallback() {
      this.$unbind();
      super.disconnectedCallback();
    }
    $propertyChangedCallback(name, oldValue, newValue) {
      if (Object.is(newValue, oldValue)) {
        return;
      }
      super.$propertyChangedCallback(name, oldValue, newValue);
      switch (name) {
        case "disabled":
          if (newValue) {
            this.$unbind();
          } else {
            this.$bind();
          }
          break;
      }
    }
    $bind() {
      if (!this.$onPointerDown) {
        this.$onPointerDown = this.$handlePointerDown.bind(this);
        on2(this, EVENT_POINTER_DOWN, this.$onPointerDown);
      }
      if (!this.$onPointerMove) {
        this.$onPointerMove = this.$handlePointerMove.bind(this);
        on2(this.ownerDocument, EVENT_POINTER_MOVE, this.$onPointerMove);
      }
      if (!this.$onPointerUp) {
        this.$onPointerUp = this.$handlePointerUp.bind(this);
        on2(this.ownerDocument, EVENT_POINTER_UP, this.$onPointerUp);
      }
      if (!this.$onWheel) {
        this.$onWheel = this.$handleWheel.bind(this);
        on2(this, EVENT_WHEEL, this.$onWheel, {
          passive: false,
          capture: true
        });
      }
    }
    $unbind() {
      if (this.$onPointerDown) {
        off(this, EVENT_POINTER_DOWN, this.$onPointerDown);
        this.$onPointerDown = null;
      }
      if (this.$onPointerMove) {
        off(this.ownerDocument, EVENT_POINTER_MOVE, this.$onPointerMove);
        this.$onPointerMove = null;
      }
      if (this.$onPointerUp) {
        off(this.ownerDocument, EVENT_POINTER_UP, this.$onPointerUp);
        this.$onPointerUp = null;
      }
      if (this.$onWheel) {
        off(this, EVENT_WHEEL, this.$onWheel, {
          capture: true
        });
        this.$onWheel = null;
      }
      this.$pointers.clear();
      this.style.willChange = "";
      this.$action = ACTION_NONE;
    }
    $addPointers(event) {
      const { $pointers } = this;
      if (event.changedTouches) {
        Array.from(event.changedTouches).forEach(({ identifier, pageX, pageY }) => {
          $pointers.set(identifier, {
            startX: pageX,
            startY: pageY,
            endX: pageX,
            endY: pageY
          });
        });
      } else {
        const { pointerId = 0, pageX, pageY } = event;
        $pointers.set(pointerId, {
          startX: pageX,
          startY: pageY,
          endX: pageX,
          endY: pageY
        });
      }
    }
    $removePointers(event) {
      const { $pointers } = this;
      if (event.changedTouches) {
        Array.from(event.changedTouches).forEach(({ identifier }) => {
          $pointers.delete(identifier);
        });
      } else {
        const { pointerId = 0 } = event;
        $pointers.delete(pointerId);
      }
      if ($pointers.size === 0) {
        this.style.willChange = "";
        this.$action = ACTION_NONE;
      }
    }
    $handlePointerDown(event) {
      const { buttons, button, type } = event;
      if (this.disabled || // Handle pointer or mouse event, and ignore touch event
      (type === "pointerdown" && event.pointerType === "mouse" || type === "mousedown") && // No primary button (Usually the left button)
      (isNumber(buttons) && buttons !== 1 || isNumber(button) && button !== 0 || event.ctrlKey)) {
        return;
      }
      this.$addPointers(event);
      const { $pointers } = this;
      let action = ACTION_NONE;
      if ($pointers.size > 1) {
        action = ACTION_TRANSFORM;
      } else if (isElement(event.target)) {
        action = event.target.action || event.target.getAttribute(ATTRIBUTE_ACTION) || ACTION_NONE;
      }
      if (this.$emit(EVENT_ACTION_START, {
        action,
        relatedEvent: event
      }) === false) {
        this.$removePointers(event);
        return;
      }
      event.preventDefault();
      this.$action = action;
      this.style.willChange = "transform";
    }
    $handlePointerMove(event) {
      const { $action, $pointers } = this;
      if (this.disabled || $action === ACTION_NONE || $pointers.size === 0) {
        return;
      }
      if (this.$emit(EVENT_ACTION_MOVE, {
        action: $action,
        relatedEvent: event
      }) === false) {
        return;
      }
      event.preventDefault();
      if (event.changedTouches) {
        Array.from(event.changedTouches).forEach(({ identifier, pageX, pageY }) => {
          const pointer = $pointers.get(identifier);
          if (pointer) {
            Object.assign(pointer, {
              endX: pageX,
              endY: pageY
            });
          }
        });
      } else {
        const { pointerId = 0, pageX, pageY } = event;
        const pointer = $pointers.get(pointerId);
        if (pointer) {
          Object.assign(pointer, {
            endX: pageX,
            endY: pageY
          });
        }
      }
      const detail = {
        action: $action,
        relatedEvent: event
      };
      if ($action === ACTION_TRANSFORM) {
        const pointers2 = new Map($pointers);
        let maxRotateRate = 0;
        let maxScaleRate = 0;
        let rotate = 0;
        let scale = 0;
        let centerX = event.pageX;
        let centerY = event.pageY;
        $pointers.forEach((pointer, pointerId) => {
          pointers2.delete(pointerId);
          pointers2.forEach((pointer2) => {
            let x1 = pointer2.startX - pointer.startX;
            let y1 = pointer2.startY - pointer.startY;
            let x22 = pointer2.endX - pointer.endX;
            let y22 = pointer2.endY - pointer.endY;
            let z1 = 0;
            let z22 = 0;
            let a1 = 0;
            let a25 = 0;
            if (x1 === 0) {
              if (y1 < 0) {
                a1 = Math.PI * 2;
              } else if (y1 > 0) {
                a1 = Math.PI;
              }
            } else if (x1 > 0) {
              a1 = Math.PI / 2 + Math.atan(y1 / x1);
            } else if (x1 < 0) {
              a1 = Math.PI * 1.5 + Math.atan(y1 / x1);
            }
            if (x22 === 0) {
              if (y22 < 0) {
                a25 = Math.PI * 2;
              } else if (y22 > 0) {
                a25 = Math.PI;
              }
            } else if (x22 > 0) {
              a25 = Math.PI / 2 + Math.atan(y22 / x22);
            } else if (x22 < 0) {
              a25 = Math.PI * 1.5 + Math.atan(y22 / x22);
            }
            if (a25 > 0 || a1 > 0) {
              const rotateRate = a25 - a1;
              const absRotateRate = Math.abs(rotateRate);
              if (absRotateRate > maxRotateRate) {
                maxRotateRate = absRotateRate;
                rotate = rotateRate;
                centerX = (pointer.startX + pointer2.startX) / 2;
                centerY = (pointer.startY + pointer2.startY) / 2;
              }
            }
            x1 = Math.abs(x1);
            y1 = Math.abs(y1);
            x22 = Math.abs(x22);
            y22 = Math.abs(y22);
            if (x1 > 0 && y1 > 0) {
              z1 = Math.sqrt(x1 * x1 + y1 * y1);
            } else if (x1 > 0) {
              z1 = x1;
            } else if (y1 > 0) {
              z1 = y1;
            }
            if (x22 > 0 && y22 > 0) {
              z22 = Math.sqrt(x22 * x22 + y22 * y22);
            } else if (x22 > 0) {
              z22 = x22;
            } else if (y22 > 0) {
              z22 = y22;
            }
            if (z1 > 0 && z22 > 0) {
              const scaleRate = (z22 - z1) / z1;
              const absScaleRate = Math.abs(scaleRate);
              if (absScaleRate > maxScaleRate) {
                maxScaleRate = absScaleRate;
                scale = scaleRate;
                centerX = (pointer.startX + pointer2.startX) / 2;
                centerY = (pointer.startY + pointer2.startY) / 2;
              }
            }
          });
        });
        const rotatable = maxRotateRate > 0;
        const scalable = maxScaleRate > 0;
        if (rotatable && scalable) {
          detail.rotate = rotate;
          detail.scale = scale;
          detail.centerX = centerX;
          detail.centerY = centerY;
        } else if (rotatable) {
          detail.action = ACTION_ROTATE;
          detail.rotate = rotate;
          detail.centerX = centerX;
          detail.centerY = centerY;
        } else if (scalable) {
          detail.action = ACTION_SCALE;
          detail.scale = scale;
          detail.centerX = centerX;
          detail.centerY = centerY;
        } else {
          detail.action = ACTION_NONE;
        }
      } else {
        const [pointer] = Array.from($pointers.values());
        Object.assign(detail, pointer);
      }
      $pointers.forEach((pointer) => {
        pointer.startX = pointer.endX;
        pointer.startY = pointer.endY;
      });
      if (detail.action !== ACTION_NONE) {
        this.$emit(EVENT_ACTION, detail);
      }
    }
    $handlePointerUp(event) {
      const { $action } = this;
      if (this.disabled) {
        this.$removePointers(event);
        return;
      }
      if ($action === ACTION_NONE) {
        this.$removePointers(event);
        return;
      }
      if (this.$emit(EVENT_ACTION_END, {
        action: $action,
        relatedEvent: event
      }) === false) {
        this.$removePointers(event);
        return;
      }
      event.preventDefault();
      this.$removePointers(event);
    }
    $handleWheel(event) {
      if (this.disabled) {
        return;
      }
      event.preventDefault();
      if (this.$wheeling) {
        return;
      }
      this.$wheeling = true;
      setTimeout(() => {
        this.$wheeling = false;
      }, 50);
      const delta = event.deltaY > 0 ? -1 : 1;
      const scale = delta * this.scaleStep;
      this.$emit(EVENT_ACTION, {
        action: ACTION_SCALE,
        scale,
        relatedEvent: event
      });
    }
    /**
     * Changes the current action to a new one.
     * @param {string} action The new action.
     * @returns {CropperCanvas} Returns `this` for chaining.
     */
    $setAction(action) {
      if (isString(action)) {
        this.$action = action;
      }
      return this;
    }
    /**
     * Generates a real canvas element, with the image draw into if there is one.
     * @param {object} [options] The available options.
     * @param {number} [options.width] The width of the canvas.
     * @param {number} [options.height] The height of the canvas.
     * @param {Function} [options.beforeDraw] The function called before drawing the image onto the canvas.
     * @returns {Promise} Returns a promise that resolves to the generated canvas element.
     */
    $toCanvas(options) {
      return new Promise((resolve, reject) => {
        if (!this.isConnected) {
          reject(new Error("The current element is not connected to the DOM."));
          return;
        }
        const canvas = document.createElement("canvas");
        let width = this.offsetWidth;
        let height = this.offsetHeight;
        let scale = 1;
        if (isPlainObject(options) && (isPositiveNumber(options.width) || isPositiveNumber(options.height))) {
          ({ width, height } = getAdjustedSizes({
            aspectRatio: width / height,
            width: options.width,
            height: options.height
          }));
          scale = width / this.offsetWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const cropperImage = this.querySelector(this.$getTagNameOf(CROPPER_IMAGE));
        if (!cropperImage) {
          resolve(canvas);
          return;
        }
        cropperImage.$ready().then((image) => {
          const context = canvas.getContext("2d");
          if (context) {
            const [a25, b20, c25, d24, e22, f17] = cropperImage.$getTransform();
            let newE = e22;
            let newF = f17;
            let destWidth = image.naturalWidth;
            let destHeight = image.naturalHeight;
            if (scale !== 1) {
              newE *= scale;
              newF *= scale;
              destWidth *= scale;
              destHeight *= scale;
            }
            const centerX = destWidth / 2;
            const centerY = destHeight / 2;
            context.fillStyle = "transparent";
            context.fillRect(0, 0, width, height);
            if (isPlainObject(options) && isFunction(options.beforeDraw)) {
              options.beforeDraw.call(this, context, canvas);
            }
            context.save();
            context.translate(centerX, centerY);
            context.transform(a25, b20, c25, d24, newE, newF);
            context.translate(-centerX, -centerY);
            context.drawImage(image, 0, 0, destWidth, destHeight);
            context.restore();
          }
          resolve(canvas);
        }).catch(reject);
      });
    }
  };
  CropperCanvas.$name = CROPPER_CANVAS;
  CropperCanvas.$version = "2.3.1";

  // node_modules/@cropper/element-image/dist/element-image.esm.raw.js
  var style3 = `:host{display:inline-block}img{display:block;height:100%;max-height:none!important;max-width:none!important;min-height:0!important;min-width:0!important;width:100%}`;
  var canvasCache = /* @__PURE__ */ new WeakMap();
  var NATIVE_ATTRIBUTES = [
    "alt",
    "crossorigin",
    "decoding",
    "elementtiming",
    "fetchpriority",
    "loading",
    "referrerpolicy",
    "sizes",
    "src",
    "srcset"
  ];
  var CropperImage = class extends CropperElement {
    constructor() {
      super(...arguments);
      this.$isReady = false;
      this.$insetRejected = false;
      this.$matrix = [1, 0, 0, 1, 0, 0];
      this.$onLoad = null;
      this.$onCanvasAction = null;
      this.$onCanvasActionEnd = null;
      this.$onCanvasActionStart = null;
      this.$actionStartTarget = null;
      this.$style = style3;
      this.$image = new Image();
      this.initialCenterSize = "";
      this.initialFit = OBJECT_FIT_CONTAIN;
      this.maxFit = "";
      this.minFit = "";
      this.maxInset = "auto";
      this.minInset = "auto";
      this.zoomAroundCenter = false;
      this.rotatable = false;
      this.scalable = false;
      this.skewable = false;
      this.slottable = false;
      this.translatable = false;
      this.alt = "";
      this.crossorigin = "";
      this.decoding = "";
      this.elementtiming = "";
      this.fetchpriority = "";
      this.loading = "";
      this.referrerpolicy = "";
      this.sizes = "";
      this.src = "";
      this.srcset = "";
    }
    set $canvas(element) {
      canvasCache.set(this, element);
    }
    get $canvas() {
      return canvasCache.get(this);
    }
    static get observedAttributes() {
      return super.observedAttributes.concat(NATIVE_ATTRIBUTES, [
        "initial-center-size",
        "initial-fit",
        "max-fit",
        "max-inset",
        "min-fit",
        "min-inset",
        "rotatable",
        "scalable",
        "skewable",
        "translatable",
        "zoom-around-center"
      ]);
    }
    attributeChangedCallback(name, oldValue, newValue) {
      if (Object.is(newValue, oldValue)) {
        return;
      }
      super.attributeChangedCallback(name, oldValue, newValue);
      if (NATIVE_ATTRIBUTES.includes(name)) {
        if (newValue === null) {
          this.$image.removeAttribute(name);
        } else {
          this.$image.setAttribute(name, newValue);
        }
      }
    }
    $propertyChangedCallback(name, oldValue, newValue) {
      if (Object.is(newValue, oldValue)) {
        return;
      }
      super.$propertyChangedCallback(name, oldValue, newValue);
      switch (name) {
        case "initialCenterSize":
        case "initialFit":
          this.$nextTick(() => {
            if (this.$isReady && this.$canvas) {
              this.$center(newValue);
            }
          });
          break;
        case "maxFit":
        case "minFit":
        case "maxInset":
        case "minInset":
          this.$nextTick(() => {
            if (this.$isReady && this.$canvas) {
              this.$resetTransform();
              this.$center(this.initialCenterSize || this.initialFit);
            }
          });
          break;
        case "src":
          this.$isReady = false;
          break;
      }
    }
    connectedCallback() {
      super.connectedCallback();
      const { $image } = this;
      const $canvas = this.closest(this.$getTagNameOf(CROPPER_CANVAS));
      if ($canvas) {
        this.$canvas = $canvas;
        this.$setStyles({
          // Make it a block element to avoid side effects (#1074).
          display: "block",
          position: "absolute"
        });
        this.$onCanvasActionStart = (event) => {
          var _a, _b;
          if (event.defaultPrevented) {
            return;
          }
          this.$actionStartTarget = (_b = (_a = event.detail) === null || _a === void 0 ? void 0 : _a.relatedEvent) === null || _b === void 0 ? void 0 : _b.target;
        };
        this.$onCanvasActionEnd = () => {
          this.$actionStartTarget = null;
        };
        this.$onCanvasAction = this.$handleAction.bind(this);
        on2($canvas, EVENT_ACTION_START, this.$onCanvasActionStart);
        on2($canvas, EVENT_ACTION_END, this.$onCanvasActionEnd);
        on2($canvas, EVENT_ACTION, this.$onCanvasAction);
      }
      this.$onLoad = this.$handleLoad.bind(this);
      on2($image, EVENT_LOAD, this.$onLoad);
      if ($image.complete && $image.naturalWidth > 0 && $image.naturalHeight > 0) {
        this.$handleLoad();
      }
      this.$getShadowRoot().appendChild($image);
    }
    disconnectedCallback() {
      const { $image, $canvas } = this;
      if ($canvas) {
        if (this.$onCanvasActionStart) {
          off($canvas, EVENT_ACTION_START, this.$onCanvasActionStart);
          this.$onCanvasActionStart = null;
        }
        if (this.$onCanvasActionEnd) {
          off($canvas, EVENT_ACTION_END, this.$onCanvasActionEnd);
          this.$onCanvasActionEnd = null;
        }
        if (this.$onCanvasAction) {
          off($canvas, EVENT_ACTION, this.$onCanvasAction);
          this.$onCanvasAction = null;
        }
      }
      if ($image && this.$onLoad) {
        off($image, EVENT_LOAD, this.$onLoad);
        this.$onLoad = null;
      }
      this.$getShadowRoot().removeChild($image);
      super.disconnectedCallback();
    }
    $exceedsFit(imageRect, canvasRect) {
      const { naturalWidth, naturalHeight } = this.$image;
      let { maxFit, minFit } = this;
      if (maxFit === OBJECT_FIT_SCALE_DOWN) {
        if (naturalWidth >= canvasRect.width || naturalHeight >= canvasRect.height) {
          maxFit = OBJECT_FIT_CONTAIN;
        } else {
          maxFit = OBJECT_FIT_NONE;
        }
      }
      switch (maxFit) {
        case OBJECT_FIT_COVER:
          if (imageRect.width > canvasRect.width && imageRect.height > canvasRect.height) {
            return true;
          }
          break;
        case OBJECT_FIT_FILL:
        case OBJECT_FIT_CONTAIN:
          if (imageRect.width > canvasRect.width || imageRect.height > canvasRect.height) {
            return true;
          }
          break;
        case OBJECT_FIT_NONE:
          if (imageRect.width > naturalWidth || imageRect.height > naturalHeight) {
            return true;
          }
          break;
      }
      if (minFit === OBJECT_FIT_SCALE_DOWN) {
        if (naturalWidth >= canvasRect.width || naturalHeight >= canvasRect.height) {
          minFit = OBJECT_FIT_CONTAIN;
        } else {
          minFit = OBJECT_FIT_NONE;
        }
      }
      switch (minFit) {
        case OBJECT_FIT_COVER:
        case OBJECT_FIT_FILL:
          if (imageRect.width < canvasRect.width || imageRect.height < canvasRect.height) {
            return true;
          }
          break;
        case OBJECT_FIT_CONTAIN:
          if (imageRect.width < canvasRect.width && imageRect.height < canvasRect.height) {
            return true;
          }
          break;
        case OBJECT_FIT_NONE:
          if (imageRect.width < naturalWidth || imageRect.height < naturalHeight) {
            return true;
          }
          break;
      }
      return false;
    }
    $exceedsInset(imageRect, canvasRect) {
      return exceedsInset([
        imageRect.top - canvasRect.top,
        canvasRect.right - imageRect.right,
        canvasRect.bottom - imageRect.bottom,
        imageRect.left - canvasRect.left
      ], this.maxInset, this.minInset, this.$canvas, canvasRect);
    }
    $handleLoad() {
      const { $image } = this;
      this.$setStyles({
        width: $image.naturalWidth,
        height: $image.naturalHeight
      });
      if (this.$canvas) {
        this.$center(this.initialCenterSize || this.initialFit);
      }
      this.$isReady = true;
    }
    $handleAction(event) {
      if (event.defaultPrevented || this.hidden || !(this.rotatable || this.scalable || this.translatable)) {
        return;
      }
      const { $canvas } = this;
      const { detail } = event;
      if (detail) {
        const { relatedEvent } = detail;
        let { action } = detail;
        if (action === ACTION_TRANSFORM && (!this.rotatable || !this.scalable)) {
          if (this.rotatable) {
            action = ACTION_ROTATE;
          } else if (this.scalable) {
            action = ACTION_SCALE;
          } else {
            action = ACTION_NONE;
          }
        }
        switch (action) {
          case ACTION_MOVE:
            if (this.translatable) {
              let $selection = null;
              if (relatedEvent) {
                $selection = relatedEvent.target.closest(this.$getTagNameOf(CROPPER_SELECTION));
              }
              if (!$selection) {
                $selection = $canvas.querySelector(this.$getTagNameOf(CROPPER_SELECTION));
              }
              if ($selection && $selection.multiple && !$selection.active) {
                $selection = $canvas.querySelector(`${this.$getTagNameOf(CROPPER_SELECTION)}[active]`);
              }
              if (!$selection || $selection.hidden || !$selection.movable || $selection.dynamic || !(this.$actionStartTarget && $selection.contains(this.$actionStartTarget))) {
                this.$move(detail.endX - detail.startX, detail.endY - detail.startY);
              }
            }
            break;
          case ACTION_ROTATE:
            if (this.rotatable) {
              if (relatedEvent) {
                const { x: x16, y: y16 } = this.getBoundingClientRect();
                this.$rotate(detail.rotate, relatedEvent.clientX - x16, relatedEvent.clientY - y16);
              } else {
                this.$rotate(detail.rotate);
              }
            }
            break;
          case ACTION_SCALE:
            if (this.scalable) {
              if (relatedEvent) {
                const $selection = relatedEvent.target.closest(this.$getTagNameOf(CROPPER_SELECTION));
                if (!$selection || !$selection.zoomable || $selection.zoomable && $selection.dynamic) {
                  if (this.zoomAroundCenter) {
                    this.$zoom(detail.scale);
                  } else {
                    const { x: x16, y: y16 } = this.getBoundingClientRect();
                    this.$zoom(detail.scale, relatedEvent.clientX - x16, relatedEvent.clientY - y16);
                  }
                }
              } else {
                this.$zoom(detail.scale);
              }
            }
            break;
          case ACTION_TRANSFORM:
            if (this.rotatable && this.scalable) {
              const { rotate } = detail;
              let { scale } = detail;
              if (scale < 0) {
                scale = 1 / (1 - scale);
              } else {
                scale += 1;
              }
              const cos = Math.cos(rotate);
              const sin = Math.sin(rotate);
              const [scaleX, skewY, skewX, scaleY] = [
                cos * scale,
                sin * scale,
                -sin * scale,
                cos * scale
              ];
              if (relatedEvent) {
                const clientRect = this.getBoundingClientRect();
                const x16 = relatedEvent.clientX - clientRect.x;
                const y16 = relatedEvent.clientY - clientRect.y;
                const [a25, b20, c25, d24] = this.$matrix;
                const originX = clientRect.width / 2;
                const originY = clientRect.height / 2;
                const moveX = x16 - originX;
                const moveY = y16 - originY;
                const translateX = (moveX * d24 - c25 * moveY) / (a25 * d24 - c25 * b20);
                const translateY = (moveY * a25 - b20 * moveX) / (a25 * d24 - c25 * b20);
                this.$transform(scaleX, skewY, skewX, scaleY, translateX * (1 - scaleX) + translateY * skewX, translateY * (1 - scaleY) + translateX * skewY);
              } else {
                this.$transform(scaleX, skewY, skewX, scaleY, 0, 0);
              }
            }
            break;
        }
      }
    }
    /**
     * Defers the callback to execute after successfully loading the image.
     * @param {Function} [callback] The callback to execute after successfully loading the image.
     * @returns {Promise} Returns a promise that resolves to the image element.
     */
    $ready(callback) {
      const { $image } = this;
      const promise = new Promise((resolve, reject) => {
        const error = new Error("Failed to load the image source");
        if ($image.complete) {
          if ($image.naturalWidth > 0 && $image.naturalHeight > 0) {
            resolve($image);
          } else {
            reject(error);
          }
        } else {
          const onLoad = () => {
            off($image, EVENT_ERROR, onError);
            setTimeout(() => {
              resolve($image);
            });
          };
          const onError = () => {
            off($image, EVENT_LOAD, onLoad);
            reject(error);
          };
          once($image, EVENT_LOAD, onLoad);
          once($image, EVENT_ERROR, onError);
        }
      });
      if (isFunction(callback)) {
        promise.then((image) => {
          callback(image);
          return image;
        });
      }
      return promise;
    }
    /**
     * Aligns the image to the center of its parent element.
     * @param {string} [size] The size of the image.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $center(size) {
      const { parentElement } = this;
      if (!parentElement) {
        return this;
      }
      const container = parentElement.getBoundingClientRect();
      const containerWidth = container.width;
      const containerHeight = container.height;
      const { x: x16, y: y16, width, height } = this.getBoundingClientRect();
      const startX = x16 + width / 2;
      const startY = y16 + height / 2;
      const endX = container.x + containerWidth / 2;
      const endY = container.y + containerHeight / 2;
      const { translatable } = this;
      if (!translatable && !this.$isReady) {
        this.translatable = true;
        this.$nextTick(() => {
          this.translatable = translatable;
        });
      }
      this.$move(endX - startX, endY - startY);
      const { maxFit, minFit } = this;
      if (size || maxFit || minFit) {
        const { naturalWidth, naturalHeight } = this.$image;
        switch (size) {
          case OBJECT_FIT_COVER:
            if ([
              OBJECT_FIT_FILL,
              OBJECT_FIT_CONTAIN,
              OBJECT_FIT_SCALE_DOWN
            ].includes(maxFit) || maxFit === OBJECT_FIT_NONE && (naturalWidth < containerWidth || naturalHeight < containerHeight)) {
              size = maxFit;
            } else if (minFit === OBJECT_FIT_NONE && naturalWidth > containerWidth && naturalHeight > containerHeight) {
              size = minFit;
            }
            break;
          case OBJECT_FIT_FILL:
            if ([OBJECT_FIT_CONTAIN, OBJECT_FIT_SCALE_DOWN].includes(maxFit) || maxFit === OBJECT_FIT_NONE && (naturalWidth < containerWidth || naturalHeight < containerHeight)) {
              size = maxFit;
            } else if (minFit === OBJECT_FIT_COVER || minFit === OBJECT_FIT_NONE && naturalWidth > containerWidth && naturalHeight > containerHeight) {
              size = minFit;
            }
            break;
          case OBJECT_FIT_CONTAIN:
            if (maxFit === OBJECT_FIT_SCALE_DOWN || maxFit === OBJECT_FIT_NONE && naturalWidth < containerWidth && naturalHeight < containerHeight) {
              size = maxFit;
            } else if ([OBJECT_FIT_COVER, OBJECT_FIT_FILL].includes(minFit) || minFit === OBJECT_FIT_NONE && (naturalWidth > containerWidth || naturalHeight > containerHeight)) {
              size = minFit;
            }
            break;
          case OBJECT_FIT_SCALE_DOWN:
            if (maxFit === OBJECT_FIT_NONE && naturalWidth < containerWidth && naturalHeight < containerHeight) {
              size = maxFit;
            } else if ([OBJECT_FIT_COVER, OBJECT_FIT_FILL, OBJECT_FIT_CONTAIN].includes(minFit) || minFit === OBJECT_FIT_NONE && (naturalWidth > containerWidth && naturalHeight > containerHeight)) {
              size = minFit;
            }
            break;
          // case OBJECT_FIT_NONE:
          default:
            if ([
              OBJECT_FIT_COVER,
              OBJECT_FIT_FILL,
              OBJECT_FIT_CONTAIN,
              OBJECT_FIT_SCALE_DOWN
            ].includes(maxFit) && (naturalWidth > containerWidth || naturalHeight > containerHeight)) {
              size = maxFit;
            } else if ([
              OBJECT_FIT_COVER,
              OBJECT_FIT_FILL,
              OBJECT_FIT_CONTAIN,
              OBJECT_FIT_SCALE_DOWN
            ].includes(minFit) && naturalWidth < containerWidth && naturalHeight < containerHeight) {
              size = minFit;
            }
        }
        const scaleX = containerWidth / width;
        const scaleY = containerHeight / height;
        const { scalable } = this;
        if (!scalable && !this.$isReady) {
          this.scalable = true;
          this.$nextTick(() => {
            this.scalable = scalable;
          });
        }
        switch (size) {
          case OBJECT_FIT_COVER:
            this.$scale(Math.max(scaleX, scaleY));
            break;
          case OBJECT_FIT_CONTAIN:
            this.$scale(Math.min(scaleX, scaleY));
            break;
          case OBJECT_FIT_FILL:
            this.$scale(scaleX, scaleY);
            break;
          case OBJECT_FIT_SCALE_DOWN:
            this.$scale(Math.min(scaleX, scaleY, 1));
            break;
          case OBJECT_FIT_NONE:
            this.$scale(1);
            break;
        }
      }
      return this;
    }
    /**
     * Moves the image.
     * @param {number} x The moving distance in the horizontal direction.
     * @param {number} [y] The moving distance in the vertical direction.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $move(x16, y16 = x16) {
      if (this.translatable && isNumber(x16) && isNumber(y16)) {
        const [a25, b20, c25, d24] = this.$matrix;
        const e22 = (x16 * d24 - c25 * y16) / (a25 * d24 - c25 * b20);
        const f17 = (y16 * a25 - b20 * x16) / (a25 * d24 - c25 * b20);
        const { $matrix } = this;
        this.$translate(e22, f17);
        if (this.$matrix === $matrix && this.$insetRejected && x16 !== 0 && y16 !== 0) {
          this.$move(x16, 0);
          this.$move(0, y16);
        }
      }
      return this;
    }
    /**
     * Moves the image to a specific position.
     * @param {number} x The new position in the horizontal direction.
     * @param {number} [y] The new position in the vertical direction.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $moveTo(x16, y16 = x16) {
      if (this.translatable && isNumber(x16) && isNumber(y16)) {
        const [a25, b20, c25, d24] = this.$matrix;
        const e22 = (x16 * d24 - c25 * y16) / (a25 * d24 - c25 * b20);
        const f17 = (y16 * a25 - b20 * x16) / (a25 * d24 - c25 * b20);
        this.$setTransform(a25, b20, c25, d24, e22, f17);
      }
      return this;
    }
    /**
     * Rotates the image.
     * {@link https://developer.mozilla.org/en-US/docs/Web/CSS/transform-function/rotate}
     * {@link https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/rotate}
     * @param {number|string} angle The rotation angle (in radians).
     * @param {number} [x] The rotation origin in the horizontal, defaults to the center of the image.
     * @param {number} [y] The rotation origin in the vertical, defaults to the center of the image.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $rotate(angle, x16, y16) {
      if (this.rotatable) {
        const radian = toAngleInRadian(angle);
        const cos = Math.cos(radian);
        const sin = Math.sin(radian);
        const [scaleX, skewY, skewX, scaleY] = [cos, sin, -sin, cos];
        if (isNumber(x16) && isNumber(y16)) {
          const [a25, b20, c25, d24] = this.$matrix;
          const { width, height } = this.getBoundingClientRect();
          const originX = width / 2;
          const originY = height / 2;
          const moveX = x16 - originX;
          const moveY = y16 - originY;
          const translateX = (moveX * d24 - c25 * moveY) / (a25 * d24 - c25 * b20);
          const translateY = (moveY * a25 - b20 * moveX) / (a25 * d24 - c25 * b20);
          this.$transform(scaleX, skewY, skewX, scaleY, translateX * (1 - scaleX) - translateY * skewX, translateY * (1 - scaleY) - translateX * skewY);
        } else {
          this.$transform(scaleX, skewY, skewX, scaleY, 0, 0);
        }
      }
      return this;
    }
    /**
     * Zooms the image.
     * @param {number} scale The zoom factor. Positive numbers for zooming in, and negative numbers for zooming out.
     * @param {number} [x] The zoom origin in the horizontal, defaults to the center of the image.
     * @param {number} [y] The zoom origin in the vertical, defaults to the center of the image.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $zoom(scale, x16, y16) {
      if (!this.scalable || scale === 0) {
        return this;
      }
      if (scale < 0) {
        scale = 1 / (1 - scale);
      } else {
        scale += 1;
      }
      if (isNumber(x16) && isNumber(y16)) {
        const [a25, b20, c25, d24] = this.$matrix;
        const { width, height } = this.getBoundingClientRect();
        const originX = width / 2;
        const originY = height / 2;
        const moveX = x16 - originX;
        const moveY = y16 - originY;
        const translateX = (moveX * d24 - c25 * moveY) / (a25 * d24 - c25 * b20);
        const translateY = (moveY * a25 - b20 * moveX) / (a25 * d24 - c25 * b20);
        this.$transform(scale, 0, 0, scale, translateX * (1 - scale), translateY * (1 - scale));
      } else {
        this.$scale(scale);
      }
      return this;
    }
    /**
     * Scales the image.
     * {@link https://developer.mozilla.org/en-US/docs/Web/CSS/transform-function/scale}
     * {@link https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/scale}
     * @param {number} x The scaling factor in the horizontal direction.
     * @param {number} [y] The scaling factor in the vertical direction.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $scale(x16, y16 = x16) {
      if (this.scalable) {
        this.$transform(x16, 0, 0, y16, 0, 0);
      }
      return this;
    }
    /**
     * Skews the image.
     * {@link https://developer.mozilla.org/en-US/docs/Web/CSS/transform-function/skew}
     * {@link https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/transform}
     * @param {number|string} x The skewing angle in the horizontal direction.
     * @param {number|string} [y] The skewing angle in the vertical direction.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $skew(x16, y16 = 0) {
      if (this.skewable) {
        const radianX = toAngleInRadian(x16);
        const radianY = toAngleInRadian(y16);
        this.$transform(1, Math.tan(radianY), Math.tan(radianX), 1, 0, 0);
      }
      return this;
    }
    /**
     * Translates the image.
     * {@link https://developer.mozilla.org/en-US/docs/Web/CSS/transform-function/translate}
     * {@link https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/translate}
     * @param {number} x The translating distance in the horizontal direction.
     * @param {number} [y] The translating distance in the vertical direction.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $translate(x16, y16 = x16) {
      if (this.translatable && isNumber(x16) && isNumber(y16)) {
        this.$transform(1, 0, 0, 1, x16, y16);
      }
      return this;
    }
    /**
     * Transforms the image.
     * {@link https://developer.mozilla.org/en-US/docs/Web/CSS/transform-function/matrix}
     * {@link https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/transform}
     * @param {number} a The scaling factor in the horizontal direction.
     * @param {number} b The skewing angle in the vertical direction.
     * @param {number} c The skewing angle in the horizontal direction.
     * @param {number} d The scaling factor in the vertical direction.
     * @param {number} e The translating distance in the horizontal direction.
     * @param {number} f The translating distance in the vertical direction.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $transform(a25, b20, c25, d24, e22, f17) {
      if (isNumber(a25) && isNumber(b20) && isNumber(c25) && isNumber(d24) && isNumber(e22) && isNumber(f17)) {
        return this.$setTransform(multiplyMatrices(this.$matrix, [a25, b20, c25, d24, e22, f17]));
      }
      return this;
    }
    /**
     * Resets (overrides) the current transform to the specific identity matrix.
     * {@link https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/setTransform}
     * @param {number|Array} a The scaling factor in the horizontal direction.
     * @param {number} b The skewing angle in the vertical direction.
     * @param {number} c The skewing angle in the horizontal direction.
     * @param {number} d The scaling factor in the vertical direction.
     * @param {number} e The translating distance in the horizontal direction.
     * @param {number} f The translating distance in the vertical direction.
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $setTransform(a25, b20, c25, d24, e22, f17) {
      this.$insetRejected = false;
      if (this.rotatable || this.scalable || this.skewable || this.translatable) {
        if (Array.isArray(a25)) {
          [a25, b20, c25, d24, e22, f17] = a25;
        }
        if (isNumber(a25) && isNumber(b20) && isNumber(c25) && isNumber(d24) && isNumber(e22) && isNumber(f17)) {
          const oldMatrix = [...this.$matrix];
          const newMatrix = [a25, b20, c25, d24, e22, f17];
          if (this.$isReady && this.$canvas) {
            const { $canvas } = this;
            const canvasRect = $canvas.getBoundingClientRect();
            this.style.transform = `matrix(${newMatrix.join(", ")})`;
            const imageRect = this.$image.getBoundingClientRect();
            this.style.transform = `matrix(${oldMatrix.join(", ")})`;
            if (this.$exceedsFit(imageRect, canvasRect)) {
              return this;
            }
            if (this.$exceedsInset(imageRect, canvasRect)) {
              this.$insetRejected = true;
              return this;
            }
            if (this.$emit(EVENT_CHANGE, {
              x: imageRect.x - canvasRect.x,
              y: imageRect.y - canvasRect.y,
              width: imageRect.width,
              height: imageRect.height
            }) === false) {
              return this;
            }
          }
          if (this.$emit(EVENT_TRANSFORM, {
            matrix: newMatrix,
            oldMatrix
          }) === false) {
            return this;
          }
          this.$matrix = newMatrix;
          this.style.transform = `matrix(${newMatrix.join(", ")})`;
        }
      }
      return this;
    }
    /**
     * Retrieves the current transformation matrix being applied to the element.
     * {@link https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getTransform}
     * @returns {Array} Returns the readonly transformation matrix.
     */
    $getTransform() {
      return this.$matrix.slice();
    }
    /**
     * Resets the current transform to the initial identity matrix.
     * {@link https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/resetTransform}
     * @returns {CropperImage} Returns `this` for chaining.
     */
    $resetTransform() {
      return this.$setTransform([1, 0, 0, 1, 0, 0]);
    }
  };
  CropperImage.$name = CROPPER_IMAGE;
  CropperImage.$version = "2.3.1";

  // node_modules/@cropper/element-shade/dist/element-shade.esm.raw.js
  var style4 = `:host{display:block;height:0;left:0;outline:var(--theme-color) solid 1px;position:relative;top:0;width:0}:host([transparent]){outline-color:transparent}`;
  var canvasCache2 = /* @__PURE__ */ new WeakMap();
  var CropperShade = class extends CropperElement {
    constructor() {
      super(...arguments);
      this.$onWindowResize = null;
      this.$onCanvasActionEnd = null;
      this.$onCanvasActionStart = null;
      this.$onSelectionChange = null;
      this.$style = style4;
      this.x = 0;
      this.y = 0;
      this.width = 0;
      this.height = 0;
      this.borderRadius = "";
      this.slottable = false;
      this.themeColor = "rgba(0, 0, 0, 0.65)";
    }
    set $canvas(element) {
      canvasCache2.set(this, element);
    }
    get $canvas() {
      return canvasCache2.get(this);
    }
    static get observedAttributes() {
      return super.observedAttributes.concat([
        "border-radius",
        "height",
        "width",
        "x",
        "y"
      ]);
    }
    $propertyChangedCallback(name, oldValue, newValue) {
      if (Object.is(newValue, oldValue)) {
        return;
      }
      super.$propertyChangedCallback(name, oldValue, newValue);
      if (name === "borderRadius") {
        this.$nextTick(() => {
          this.$render();
        });
      }
    }
    connectedCallback() {
      super.connectedCallback();
      const $canvas = this.closest(this.$getTagNameOf(CROPPER_CANVAS));
      if ($canvas) {
        this.$canvas = $canvas;
        this.style.position = "absolute";
        const $selection = $canvas.querySelector(this.$getTagNameOf(CROPPER_SELECTION));
        if ($selection) {
          this.borderRadius = $selection.borderRadius;
          this.$onWindowResize = this.$render.bind(this);
          this.$onCanvasActionStart = (event) => {
            if ($selection.hidden && event.detail.action === ACTION_SELECT) {
              this.hidden = false;
            }
          };
          this.$onCanvasActionEnd = (event) => {
            if ($selection.hidden && event.detail.action === ACTION_SELECT) {
              this.hidden = true;
            }
          };
          this.$onSelectionChange = (event) => {
            var _a, _b;
            if (((_b = (_a = event.target) === null || _a === void 0 ? void 0 : _a.constructor) === null || _b === void 0 ? void 0 : _b.$name) !== CROPPER_SELECTION) {
              return;
            }
            const { x: x16, y: y16, width, height } = event.defaultPrevented ? $selection : event.detail;
            this.borderRadius = event.target.borderRadius;
            this.$change(x16, y16, width, height);
            if ($selection.hidden || x16 === 0 && y16 === 0 && width === 0 && height === 0) {
              this.hidden = true;
            }
          };
          on2(window, EVENT_RESIZE, this.$onWindowResize);
          on2($canvas, EVENT_ACTION_START, this.$onCanvasActionStart);
          on2($canvas, EVENT_ACTION_END, this.$onCanvasActionEnd);
          on2($canvas, EVENT_CHANGE, this.$onSelectionChange);
        }
      }
      this.$render();
    }
    disconnectedCallback() {
      const { $canvas } = this;
      if ($canvas) {
        if (this.$onWindowResize) {
          off(window, EVENT_RESIZE, this.$onWindowResize);
          this.$onWindowResize = null;
        }
        if (this.$onCanvasActionStart) {
          off($canvas, EVENT_ACTION_START, this.$onCanvasActionStart);
          this.$onCanvasActionStart = null;
        }
        if (this.$onCanvasActionEnd) {
          off($canvas, EVENT_ACTION_END, this.$onCanvasActionEnd);
          this.$onCanvasActionEnd = null;
        }
        if (this.$onSelectionChange) {
          off($canvas, EVENT_CHANGE, this.$onSelectionChange);
          this.$onSelectionChange = null;
        }
      }
      super.disconnectedCallback();
    }
    /**
     * Changes the position and/or size of the shade.
     * @param {number} x The new position in the horizontal direction.
     * @param {number} y The new position in the vertical direction.
     * @param {number} [width] The new width.
     * @param {number} [height] The new height.
     * @returns {CropperShade} Returns `this` for chaining.
     */
    $change(x16, y16, width = this.width, height = this.height) {
      if (!isNumber(x16) || !isNumber(y16) || !isNumber(width) || !isNumber(height) || x16 === this.x && y16 === this.y && width === this.width && height === this.height) {
        return this;
      }
      if (this.hidden) {
        this.hidden = false;
      }
      this.x = x16;
      this.y = y16;
      this.width = width;
      this.height = height;
      return this.$render();
    }
    /**
     * Resets the shade to its initial position and size.
     * @returns {CropperShade} Returns `this` for chaining.
     */
    $reset() {
      return this.$change(0, 0, 0, 0);
    }
    /**
     * Refreshes the position or size of the shade.
     * @returns {CropperShade} Returns `this` for chaining.
     */
    $render() {
      return this.$setStyles({
        transform: `translate(${this.x}px, ${this.y}px)`,
        width: this.width,
        height: this.height,
        borderRadius: this.borderRadius,
        outlineWidth: WINDOW.innerWidth * WINDOW.devicePixelRatio
      });
    }
  };
  CropperShade.$name = CROPPER_SHADE;
  CropperShade.$version = "2.3.1";

  // node_modules/@cropper/element-handle/dist/element-handle.esm.raw.js
  var style5 = `:host{background-color:var(--theme-color);display:block}:host([action=move]),:host([action=select]){height:100%;left:0;position:absolute;top:0;width:100%}:host([action=move]){cursor:move}:host([action=select]){cursor:crosshair}:host([action$=-resize]){background-color:transparent;height:15px;position:absolute;width:15px}:host([action$=-resize]):after{background-color:var(--theme-color);content:"";display:block;height:5px;left:50%;position:absolute;top:50%;transform:translate(-50%,-50%);width:5px}:host([action=n-resize]),:host([action=s-resize]){cursor:ns-resize;left:50%;transform:translateX(-50%);width:100%}:host([action=n-resize]){top:-8px}:host([action=s-resize]){bottom:-8px}:host([action=e-resize]),:host([action=w-resize]){cursor:ew-resize;height:100%;top:50%;transform:translateY(-50%)}:host([action=e-resize]){right:-8px}:host([action=w-resize]){left:-8px}:host([action=ne-resize]){cursor:nesw-resize;right:-8px;top:-8px}:host([action=nw-resize]){cursor:nwse-resize;left:-8px;top:-8px}:host([action=se-resize]){bottom:-8px;cursor:nwse-resize;right:-8px}:host([action=se-resize]):after{height:15px;width:15px}@media (pointer:coarse){:host([action=se-resize]):after{height:10px;width:10px}}@media (pointer:fine){:host([action=se-resize]):after{height:5px;width:5px}}:host([action=sw-resize]){bottom:-8px;cursor:nesw-resize;left:-8px}:host([plain]){background-color:transparent}`;
  var CropperHandle = class extends CropperElement {
    constructor() {
      super(...arguments);
      this.$onCanvasCropEnd = null;
      this.$onCanvasCropStart = null;
      this.$style = style5;
      this.action = ACTION_NONE;
      this.plain = false;
      this.slottable = false;
      this.themeColor = "rgba(51, 153, 255, 0.5)";
    }
    static get observedAttributes() {
      return super.observedAttributes.concat([
        "action",
        "plain"
      ]);
    }
  };
  CropperHandle.$name = CROPPER_HANDLE;
  CropperHandle.$version = "2.3.1";

  // node_modules/@cropper/element-selection/dist/element-selection.esm.raw.js
  function __awaiter(thisArg, _arguments, P15, generator) {
    function adopt(value) {
      return value instanceof P15 ? value : new P15(function(resolve) {
        resolve(value);
      });
    }
    return new (P15 || (P15 = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e22) {
          reject(e22);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e22) {
          reject(e22);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  }
  var style6 = `:host{display:block;left:0;position:relative;right:0}:host([outlined]){outline:1px solid var(--theme-color)}:host([multiple]){outline:1px dashed hsla(0,0%,100%,.5)}:host([multiple]):after{bottom:0;content:"";cursor:pointer;display:block;left:0;position:absolute;right:0;top:0}:host([multiple][active]){outline-color:var(--theme-color);z-index:1}:host([multiple])>*{visibility:hidden}:host([multiple][active])>*{visibility:visible}:host([multiple][active]):after{display:none}`;
  var canvasCache3 = /* @__PURE__ */ new WeakMap();
  var imageCache = /* @__PURE__ */ new WeakMap();
  function toLength(value, base, scale) {
    const number = parseFloat(value);
    if (Number.isNaN(number)) {
      return 0;
    }
    return value.trim().endsWith("%") ? number / 100 * base : number * scale;
  }
  function expandCorners(values) {
    const [a25, b20 = a25, c25 = a25, d24 = b20] = values;
    return [a25, b20, c25, d24];
  }
  function resolveBorderRadius(value, width, height, scale) {
    const [horizontal, vertical = horizontal] = value.split("/").map((part) => {
      const values = part.trim().split(/\s+/).filter(Boolean).slice(0, 4);
      return values.length > 0 ? values : ["0"];
    });
    const xs = expandCorners(horizontal).map((item) => toLength(item, width, scale));
    const ys = expandCorners(vertical).map((item) => toLength(item, height, scale));
    const radii = xs.map((x16, i21) => [Math.max(x16, 0), Math.max(ys[i21], 0)]);
    const [tl, tr, br, bl] = radii;
    const ratio = Math.min(1, width / (tl[0] + tr[0] || 1), width / (bl[0] + br[0] || 1), height / (tl[1] + bl[1] || 1), height / (tr[1] + br[1] || 1));
    return ratio < 1 ? radii.map(([x16, y16]) => [x16 * ratio, y16 * ratio]) : radii;
  }
  var CropperSelection = class extends CropperElement {
    constructor() {
      super(...arguments);
      this.$onCanvasAction = null;
      this.$onCanvasActionStart = null;
      this.$onCanvasActionEnd = null;
      this.$onDocumentKeyDown = null;
      this.$action = "";
      this.$actionStartTarget = null;
      this.$resizeStart = null;
      this.$changing = false;
      this.$insetRejected = false;
      this.$style = style6;
      this.$initialSelection = {
        x: 0,
        y: 0,
        width: 0,
        height: 0
      };
      this.$changingAroundCenter = false;
      this.x = 0;
      this.y = 0;
      this.width = 0;
      this.height = 0;
      this.aspectRatio = NaN;
      this.borderRadius = "";
      this.initialAspectRatio = NaN;
      this.initialCoverage = NaN;
      this.active = false;
      this.linked = false;
      this.dynamic = false;
      this.movable = false;
      this.maxInset = "auto";
      this.minInset = "auto";
      this.resizable = false;
      this.resizeAroundCenter = false;
      this.zoomable = false;
      this.zoomAroundCenter = false;
      this.multiple = false;
      this.keyboard = false;
      this.outlined = false;
      this.precise = false;
    }
    set $canvas(element) {
      canvasCache3.set(this, element);
    }
    get $canvas() {
      return canvasCache3.get(this);
    }
    set $image(element) {
      imageCache.set(this, element);
    }
    get $image() {
      return imageCache.get(this);
    }
    static get observedAttributes() {
      return super.observedAttributes.concat([
        "active",
        "aspect-ratio",
        "border-radius",
        "dynamic",
        "height",
        "initial-aspect-ratio",
        "initial-coverage",
        "keyboard",
        "linked",
        "max-inset",
        "min-inset",
        "movable",
        "multiple",
        "outlined",
        "precise",
        "resizable",
        "resize-around-center",
        "width",
        "x",
        "y",
        "zoom-around-center",
        "zoomable"
      ]);
    }
    $propertyChangedCallback(name, oldValue, newValue) {
      if (Object.is(newValue, oldValue)) {
        return;
      }
      super.$propertyChangedCallback(name, oldValue, newValue);
      switch (name) {
        case "borderRadius":
          this.$nextTick(() => {
            this.$render();
            this.$emit(EVENT_CHANGE, {
              x: this.x,
              y: this.y,
              width: this.width,
              height: this.height
            });
          });
          break;
        case "x":
        case "y":
        case "width":
        case "height":
          if (!this.$changing) {
            this.$nextTick(() => {
              this.$change(this.x, this.y, this.width, this.height, this.aspectRatio, true);
            });
          }
          break;
        case "aspectRatio":
        case "initialAspectRatio":
          this.$nextTick(() => {
            this.$initSelection();
          });
          break;
        case "initialCoverage":
          this.$nextTick(() => {
            if (isPositiveNumber(newValue) && newValue <= 1) {
              this.$initSelection(true, isPositiveNumber(oldValue));
            }
          });
          break;
        case "keyboard":
          this.$nextTick(() => {
            if (this.$canvas) {
              if (newValue) {
                if (!this.$onDocumentKeyDown) {
                  this.$onDocumentKeyDown = this.$handleKeyDown.bind(this);
                  on2(this.ownerDocument, EVENT_KEYDOWN, this.$onDocumentKeyDown);
                }
              } else if (this.$onDocumentKeyDown) {
                off(this.ownerDocument, EVENT_KEYDOWN, this.$onDocumentKeyDown);
                this.$onDocumentKeyDown = null;
              }
            }
          });
          break;
        case "multiple":
          this.$nextTick(() => {
            if (this.$canvas) {
              const selections = this.$getSelections();
              if (newValue) {
                selections.forEach((selection) => {
                  selection.active = false;
                });
                this.active = true;
                this.$emit(EVENT_CHANGE, {
                  x: this.x,
                  y: this.y,
                  width: this.width,
                  height: this.height
                });
              } else {
                this.active = false;
                selections.slice(1).forEach((selection) => {
                  this.$removeSelection(selection);
                });
              }
            }
          });
          break;
        case "precise":
          this.$nextTick(() => {
            this.$change(this.x, this.y);
          });
          break;
        // Backwards compatible with 2.0.0-rc
        case "linked":
          if (newValue) {
            this.dynamic = true;
          }
          break;
      }
    }
    connectedCallback() {
      super.connectedCallback();
      const $canvas = this.closest(this.$getTagNameOf(CROPPER_CANVAS));
      if ($canvas) {
        this.$canvas = $canvas;
        const $image = $canvas.querySelector(this.$getTagNameOf(CROPPER_IMAGE));
        if ($image) {
          this.$image = $image;
        }
        this.$setStyles({
          position: "absolute",
          transform: `translate(${this.x}px, ${this.y}px)`
        });
        if (!this.hidden) {
          this.$render();
        }
        this.$initSelection(true);
        this.$onCanvasActionStart = this.$handleActionStart.bind(this);
        this.$onCanvasActionEnd = this.$handleActionEnd.bind(this);
        this.$onCanvasAction = this.$handleAction.bind(this);
        on2($canvas, EVENT_ACTION_START, this.$onCanvasActionStart);
        on2($canvas, EVENT_ACTION_END, this.$onCanvasActionEnd);
        on2($canvas, EVENT_ACTION, this.$onCanvasAction);
      } else {
        this.$render();
      }
    }
    disconnectedCallback() {
      const { $canvas } = this;
      if ($canvas) {
        if (this.$onCanvasActionStart) {
          off($canvas, EVENT_ACTION_START, this.$onCanvasActionStart);
          this.$onCanvasActionStart = null;
        }
        if (this.$onCanvasActionEnd) {
          off($canvas, EVENT_ACTION_END, this.$onCanvasActionEnd);
          this.$onCanvasActionEnd = null;
        }
        if (this.$onCanvasAction) {
          off($canvas, EVENT_ACTION, this.$onCanvasAction);
          this.$onCanvasAction = null;
        }
      }
      super.disconnectedCallback();
    }
    $exceedsInset(x16, y16, width, height) {
      const { parentElement, maxInset, minInset } = this;
      if (!parentElement || width === 0 && height === 0 || maxInset === "auto" && minInset === "auto") {
        return false;
      }
      const parentRect = parentElement.getBoundingClientRect();
      return exceedsInset([
        y16,
        parentRect.width - (x16 + width),
        parentRect.height - (y16 + height),
        x16
      ], maxInset, minInset, parentElement, parentRect);
    }
    $getSelections() {
      let selections = [];
      if (this.parentElement) {
        selections = Array.from(this.parentElement.querySelectorAll(this.$getTagNameOf(CROPPER_SELECTION)));
      }
      return selections;
    }
    $initSelection() {
      return __awaiter(this, arguments, void 0, function* (center = false, resize = false) {
        const { initialCoverage, parentElement } = this;
        if (isPositiveNumber(initialCoverage) && parentElement) {
          const { $canvas } = this;
          let $image = this.$image || null;
          if ($image) {
            try {
              yield $image.$ready();
            } catch (_a) {
              $image = null;
            }
            if (this.parentElement !== parentElement || this.initialCoverage !== initialCoverage) {
              return;
            }
          }
          const boundsElement = $image || $canvas || parentElement;
          const bounds = boundsElement.getBoundingClientRect();
          const offsetElement = $canvas || parentElement;
          const offset = offsetElement.getBoundingClientRect();
          const boundsX = $image ? bounds.left - offset.left : 0;
          const boundsY = $image ? bounds.top - offset.top : 0;
          const aspectRatio = this.aspectRatio || this.initialAspectRatio;
          let width = (resize ? 0 : this.width) || bounds.width * initialCoverage;
          let height = (resize ? 0 : this.height) || bounds.height * initialCoverage;
          if (isPositiveNumber(aspectRatio)) {
            ({ width, height } = getAdjustedSizes({ aspectRatio, width, height }));
          }
          if (center) {
            this.$change(boundsX + (bounds.width - width) / 2, boundsY + (bounds.height - height) / 2, width, height);
          } else {
            this.$change(this.x, this.y, width, height);
          }
          this.$initialSelection = {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
          };
        }
      });
    }
    $createSelection() {
      const newSelection = this.cloneNode(true);
      if (this.hasAttribute("id")) {
        newSelection.removeAttribute("id");
      }
      newSelection.initialCoverage = NaN;
      this.active = false;
      if (this.parentElement) {
        this.parentElement.insertBefore(newSelection, this.nextSibling);
      }
      return newSelection;
    }
    $removeSelection(selection = this) {
      if (this.parentElement) {
        const selections = this.$getSelections();
        if (selections.length > 1) {
          const index = selections.indexOf(selection);
          const activeSelection = selections[index + 1] || selections[index - 1];
          if (activeSelection) {
            selection.active = false;
            this.parentElement.removeChild(selection);
            activeSelection.active = true;
            activeSelection.$emit(EVENT_CHANGE, {
              x: activeSelection.x,
              y: activeSelection.y,
              width: activeSelection.width,
              height: activeSelection.height
            });
          }
        } else {
          this.$clear();
        }
      }
    }
    $handleActionStart(event) {
      if (event.defaultPrevented) {
        return;
      }
      const { action, relatedEvent } = event.detail || {};
      const relatedTarget = relatedEvent === null || relatedEvent === void 0 ? void 0 : relatedEvent.target;
      this.$action = "";
      this.$actionStartTarget = relatedTarget;
      this.$resizeStart = typeof action === "string" && action.endsWith("-resize") && relatedEvent ? {
        action,
        pageX: relatedEvent.pageX,
        pageY: relatedEvent.pageY,
        x: this.x,
        y: this.y,
        width: this.width,
        height: this.height
      } : null;
      if (action === ACTION_SELECT && !this.resizable && (!this.multiple || this.active) && isPositiveNumber(this.width) && isPositiveNumber(this.height) && relatedEvent && event.currentTarget) {
        const offset = getOffset(event.currentTarget);
        const selection = this.multiple && !this.hidden ? this.$createSelection() : this;
        selection.$change(relatedEvent.pageX - offset.left, relatedEvent.pageY - offset.top, this.width, this.height);
      }
      if (!this.hidden && this.multiple && !this.active && relatedTarget === this && this.parentElement) {
        this.$getSelections().forEach((selection) => {
          selection.active = false;
        });
        this.active = true;
        this.$emit(EVENT_CHANGE, {
          x: this.x,
          y: this.y,
          width: this.width,
          height: this.height
        });
      }
    }
    $handleAction(event) {
      var _a, _b;
      const { currentTarget, detail } = event;
      if (event.defaultPrevented || !currentTarget || !detail) {
        return;
      }
      const { relatedEvent } = detail;
      let { action } = detail;
      const relatedTarget = relatedEvent ? getComposedPathTarget(relatedEvent) : null;
      if (!action && this.multiple) {
        action = this.$action || (relatedTarget === null || relatedTarget === void 0 ? void 0 : relatedTarget.action);
        this.$action = action;
      }
      if (!action || this.hidden && action !== ACTION_SELECT || this.multiple && !this.active && action !== ACTION_SCALE) {
        return;
      }
      const { width, height } = this;
      let moveX = detail.endX - detail.startX;
      let moveY = detail.endY - detail.startY;
      let { aspectRatio } = this;
      let resizeStart = null;
      if (this.$resizeStart && action.endsWith("-resize")) {
        const start = this.$resizeStart;
        action = start.action;
        moveX = detail.endX - start.pageX;
        moveY = detail.endY - start.pageY;
        resizeStart = start;
      }
      if (!isPositiveNumber(aspectRatio) && relatedEvent.shiftKey) {
        const ratioWidth = (_a = resizeStart === null || resizeStart === void 0 ? void 0 : resizeStart.width) !== null && _a !== void 0 ? _a : width;
        const ratioHeight = (_b = resizeStart === null || resizeStart === void 0 ? void 0 : resizeStart.height) !== null && _b !== void 0 ? _b : height;
        aspectRatio = isPositiveNumber(ratioWidth) && isPositiveNumber(ratioHeight) ? ratioWidth / ratioHeight : 1;
      }
      switch (action) {
        case ACTION_SELECT:
          if (!this.resizable && isPositiveNumber(this.width) && isPositiveNumber(this.height)) {
            break;
          }
          if (moveX !== 0 || moveY !== 0) {
            if (moveX === 0) {
              moveX = moveY;
            } else if (moveY === 0) {
              moveY = moveX;
            }
            const { $canvas } = this;
            const offset = getOffset(currentTarget);
            (this.multiple && !this.hidden ? this.$createSelection() : this).$change(detail.startX - offset.left, detail.startY - offset.top, Math.abs(moveX), Math.abs(moveY), aspectRatio);
            if (moveX < 0) {
              if (moveY < 0) {
                action = ACTION_RESIZE_NORTHWEST;
              } else if (moveY > 0) {
                action = ACTION_RESIZE_SOUTHWEST;
              }
            } else if (moveX > 0) {
              if (moveY < 0) {
                action = ACTION_RESIZE_NORTHEAST;
              } else if (moveY > 0) {
                action = ACTION_RESIZE_SOUTHEAST;
              }
            }
            if ($canvas) {
              $canvas.$action = action;
            }
          }
          break;
        case ACTION_MOVE:
          if (this.movable && (this.dynamic || this.$actionStartTarget && this.contains(this.$actionStartTarget))) {
            this.$move(moveX, moveY);
          }
          break;
        case ACTION_SCALE:
        case ACTION_TRANSFORM:
          if (relatedEvent && this.zoomable && (this.dynamic || this.contains(relatedEvent.target))) {
            if (this.zoomAroundCenter) {
              this.$zoom(detail.scale);
            } else {
              const offset = getOffset(currentTarget);
              this.$zoom(detail.scale, relatedEvent.pageX - offset.left, relatedEvent.pageY - offset.top);
            }
          }
          break;
        default:
          this.$resize(action, moveX, moveY, aspectRatio);
      }
    }
    $handleActionEnd() {
      this.$action = "";
      this.$actionStartTarget = null;
      this.$resizeStart = null;
    }
    $handleKeyDown(event) {
      if (event.defaultPrevented || this.hidden || !this.keyboard || this.multiple && !this.active) {
        return;
      }
      const { activeElement } = document;
      if (activeElement && (["INPUT", "TEXTAREA"].includes(activeElement.tagName) || ["true", "plaintext-only"].includes(activeElement.contentEditable))) {
        return;
      }
      switch (event.key) {
        case "Backspace":
          if (event.metaKey) {
            event.preventDefault();
            this.$removeSelection();
          }
          break;
        case "Delete":
          event.preventDefault();
          this.$removeSelection();
          break;
        // Move to the left
        case "ArrowLeft":
          event.preventDefault();
          this.$move(-1, 0);
          break;
        // Move to the right
        case "ArrowRight":
          event.preventDefault();
          this.$move(1, 0);
          break;
        // Move to the top
        case "ArrowUp":
          event.preventDefault();
          this.$move(0, -1);
          break;
        // Move to the bottom
        case "ArrowDown":
          event.preventDefault();
          this.$move(0, 1);
          break;
        case "+":
          event.preventDefault();
          this.$zoom(0.1);
          break;
        case "-":
          event.preventDefault();
          this.$zoom(-0.1);
          break;
      }
    }
    /**
     * Aligns the selection to the center of its parent element.
     * @returns {CropperSelection} Returns `this` for chaining.
     */
    $center() {
      const { parentElement } = this;
      if (!parentElement) {
        return this;
      }
      const x16 = (parentElement.offsetWidth - this.width) / 2;
      const y16 = (parentElement.offsetHeight - this.height) / 2;
      return this.$change(x16, y16);
    }
    /**
     * Moves the selection.
     * @param {number} x The moving distance in the horizontal direction.
     * @param {number} [y] The moving distance in the vertical direction.
     * @returns {CropperSelection} Returns `this` for chaining.
     */
    $move(x16, y16 = x16) {
      return this.$moveTo(this.x + x16, this.y + y16);
    }
    /**
     * Moves the selection to a specific position.
     * @param {number} x The new position in the horizontal direction.
     * @param {number} [y] The new position in the vertical direction.
     * @returns {CropperSelection} Returns `this` for chaining.
     */
    $moveTo(x16, y16 = x16) {
      if (!this.movable) {
        return this;
      }
      this.$change(x16, y16);
      if (this.$insetRejected && x16 !== this.x && y16 !== this.y) {
        this.$change(x16, this.y);
        this.$change(this.x, y16);
      }
      return this;
    }
    /**
     * Adjusts the size the selection on a specific side or corner.
     * @param {string} action Indicates the side or corner to resize.
     * @param {number} [offsetX] The horizontal offset of the specific side or corner.
     * @param {number} [offsetY] The vertical offset of the specific side or corner.
     * @param {number} [aspectRatio] The aspect ratio for computing the new size if it is necessary.
     * @returns {CropperSelection} Returns `this` for chaining.
     */
    $resize(action, offsetX = 0, offsetY = 0, aspectRatio = this.aspectRatio) {
      if (!this.resizable) {
        return this;
      }
      const hasValidAspectRatio = isPositiveNumber(aspectRatio);
      const { $canvas } = this;
      let { x: x16, y: y16, width, height } = this.$resizeStart || this;
      switch (action) {
        case ACTION_RESIZE_NORTH:
          y16 += offsetY;
          height -= offsetY;
          if (height < 0) {
            action = ACTION_RESIZE_SOUTH;
            height = -height;
            y16 -= height;
          }
          if (hasValidAspectRatio) {
            offsetX = offsetY * aspectRatio;
            x16 += offsetX / 2;
            width -= offsetX;
            if (width < 0) {
              width = -width;
              x16 -= width;
            }
          }
          break;
        case ACTION_RESIZE_EAST:
          width += offsetX;
          if (width < 0) {
            action = ACTION_RESIZE_WEST;
            width = -width;
            x16 -= width;
          }
          if (hasValidAspectRatio) {
            offsetY = offsetX / aspectRatio;
            y16 -= offsetY / 2;
            height += offsetY;
            if (height < 0) {
              height = -height;
              y16 -= height;
            }
          }
          break;
        case ACTION_RESIZE_SOUTH:
          height += offsetY;
          if (height < 0) {
            action = ACTION_RESIZE_NORTH;
            height = -height;
            y16 -= height;
          }
          if (hasValidAspectRatio) {
            offsetX = offsetY * aspectRatio;
            x16 -= offsetX / 2;
            width += offsetX;
            if (width < 0) {
              width = -width;
              x16 -= width;
            }
          }
          break;
        case ACTION_RESIZE_WEST:
          x16 += offsetX;
          width -= offsetX;
          if (width < 0) {
            action = ACTION_RESIZE_EAST;
            width = -width;
            x16 -= width;
          }
          if (hasValidAspectRatio) {
            offsetY = offsetX / aspectRatio;
            y16 += offsetY / 2;
            height -= offsetY;
            if (height < 0) {
              height = -height;
              y16 -= height;
            }
          }
          break;
        case ACTION_RESIZE_NORTHEAST:
          if (hasValidAspectRatio) {
            offsetY = -offsetX / aspectRatio;
          }
          y16 += offsetY;
          height -= offsetY;
          width += offsetX;
          if (width < 0 && height < 0) {
            action = ACTION_RESIZE_SOUTHWEST;
            width = -width;
            height = -height;
            x16 -= width;
            y16 -= height;
          } else if (width < 0) {
            action = ACTION_RESIZE_NORTHWEST;
            width = -width;
            x16 -= width;
          } else if (height < 0) {
            action = ACTION_RESIZE_SOUTHEAST;
            height = -height;
            y16 -= height;
          }
          break;
        case ACTION_RESIZE_NORTHWEST:
          if (hasValidAspectRatio) {
            offsetY = offsetX / aspectRatio;
          }
          x16 += offsetX;
          y16 += offsetY;
          width -= offsetX;
          height -= offsetY;
          if (width < 0 && height < 0) {
            action = ACTION_RESIZE_SOUTHEAST;
            width = -width;
            height = -height;
            x16 -= width;
            y16 -= height;
          } else if (width < 0) {
            action = ACTION_RESIZE_NORTHEAST;
            width = -width;
            x16 -= width;
          } else if (height < 0) {
            action = ACTION_RESIZE_SOUTHWEST;
            height = -height;
            y16 -= height;
          }
          break;
        case ACTION_RESIZE_SOUTHEAST:
          if (hasValidAspectRatio) {
            offsetY = offsetX / aspectRatio;
          }
          width += offsetX;
          height += offsetY;
          if (width < 0 && height < 0) {
            action = ACTION_RESIZE_NORTHWEST;
            width = -width;
            height = -height;
            x16 -= width;
            y16 -= height;
          } else if (width < 0) {
            action = ACTION_RESIZE_SOUTHWEST;
            width = -width;
            x16 -= width;
          } else if (height < 0) {
            action = ACTION_RESIZE_NORTHEAST;
            height = -height;
            y16 -= height;
          }
          break;
        case ACTION_RESIZE_SOUTHWEST:
          if (hasValidAspectRatio) {
            offsetY = -offsetX / aspectRatio;
          }
          x16 += offsetX;
          width -= offsetX;
          height += offsetY;
          if (width < 0 && height < 0) {
            action = ACTION_RESIZE_NORTHEAST;
            width = -width;
            height = -height;
            x16 -= width;
            y16 -= height;
          } else if (width < 0) {
            action = ACTION_RESIZE_SOUTHEAST;
            width = -width;
            x16 -= width;
          } else if (height < 0) {
            action = ACTION_RESIZE_NORTHWEST;
            height = -height;
            y16 -= height;
          }
          break;
      }
      if ($canvas) {
        $canvas.$setAction(action);
      }
      const previousChangingAroundCenter = this.$changingAroundCenter;
      this.$changingAroundCenter = this.resizeAroundCenter || previousChangingAroundCenter;
      try {
        return this.$change(x16, y16, width, height);
      } finally {
        this.$changingAroundCenter = previousChangingAroundCenter;
      }
    }
    /**
     * Zooms the selection.
     * @param {number} scale The zoom factor. Positive numbers for zooming in, and negative numbers for zooming out.
     * @param {number} [x] The zoom origin in the horizontal, defaults to the center of the selection.
     * @param {number} [y] The zoom origin in the vertical, defaults to the center of the selection.
     * @returns {CropperSelection} Returns `this` for chaining.
     */
    $zoom(scale, x16, y16) {
      if (!this.zoomable || scale === 0) {
        return this;
      }
      if (scale < 0) {
        scale = 1 / (1 - scale);
      } else {
        scale += 1;
      }
      const { width, height } = this;
      const newWidth = width * scale;
      const newHeight = height * scale;
      let newX = this.x;
      let newY = this.y;
      if (isNumber(x16) && isNumber(y16)) {
        newX -= (newWidth - width) * ((x16 - this.x) / width);
        newY -= (newHeight - height) * ((y16 - this.y) / height);
      } else {
        newX -= (newWidth - width) / 2;
        newY -= (newHeight - height) / 2;
      }
      const previousChangingAroundCenter = this.$changingAroundCenter;
      this.$changingAroundCenter = this.zoomAroundCenter && !(isNumber(x16) && isNumber(y16)) || previousChangingAroundCenter;
      try {
        return this.$change(newX, newY, newWidth, newHeight);
      } finally {
        this.$changingAroundCenter = previousChangingAroundCenter;
      }
    }
    /**
     * Changes the position and/or size of the selection.
     * @param {number} x The new position in the horizontal direction.
     * @param {number} y The new position in the vertical direction.
     * @param {number} [width] The new width.
     * @param {number} [height] The new height.
     * @param {number} [aspectRatio] The new aspect ratio for this change only.
     * @param {number} [_force] Force change.
     * @returns {CropperSelection} Returns `this` for chaining.
     */
    $change(x16, y16, width = this.width, height = this.height, aspectRatio = this.aspectRatio, _force = false) {
      this.$insetRejected = false;
      if (this.$changing || !isNumber(x16) || !isNumber(y16) || !isNumber(width) || !isNumber(height) || width < 0 || height < 0) {
        return this;
      }
      if (isPositiveNumber(aspectRatio)) {
        ({ width, height } = getAdjustedSizes({ aspectRatio, width, height }, "cover"));
      }
      if (this.$changingAroundCenter) {
        if (!this.precise) {
          width = Math.round(width);
          height = Math.round(height);
          if ((width - this.width) % 2 !== 0) {
            width += width < this.width ? -1 : 1;
          }
          if ((height - this.height) % 2 !== 0) {
            height += height < this.height ? -1 : 1;
          }
        }
        const resizeStart = this.$resizeStart || this;
        x16 = resizeStart.x + (resizeStart.width - width) / 2;
        y16 = resizeStart.y + (resizeStart.height - height) / 2;
      } else if (!this.precise) {
        width = Math.round(width);
        height = Math.round(height);
        x16 = Math.round(x16);
        y16 = Math.round(y16);
      }
      if (x16 === this.x && y16 === this.y && width === this.width && height === this.height && Object.is(aspectRatio, this.aspectRatio) && !_force) {
        return this;
      }
      if (this.$exceedsInset(x16, y16, width, height)) {
        this.$insetRejected = true;
        return this;
      }
      if (this.hidden) {
        this.hidden = false;
      }
      if (this.$emit(EVENT_CHANGE, {
        x: x16,
        y: y16,
        width,
        height
      }) === false) {
        return this;
      }
      this.$changing = true;
      this.x = x16;
      this.y = y16;
      this.width = width;
      this.height = height;
      this.$changing = false;
      return this.$render();
    }
    /**
     * Resets the selection to its initial position and size.
     * @returns {CropperSelection} Returns `this` for chaining.
     */
    $reset() {
      const { x: x16, y: y16, width, height } = this.$initialSelection;
      return this.$change(x16, y16, width, height);
    }
    /**
     * Clears the selection.
     * @returns {CropperSelection} Returns `this` for chaining.
     */
    $clear() {
      this.$change(0, 0, 0, 0, NaN, true);
      this.hidden = true;
      return this;
    }
    /**
     * Refreshes the position or size of the selection.
     * @returns {CropperSelection} Returns `this` for chaining.
     */
    $render() {
      return this.$setStyles({
        transform: `translate(${this.x}px, ${this.y}px)`,
        width: this.width,
        height: this.height,
        borderRadius: this.borderRadius
      });
    }
    /**
     * Generates a real canvas element, with the image (selected area only) draw into if there is one.
     * @param {object} [options] The available options.
     * @param {number} [options.width] The width of the canvas.
     * @param {number} [options.height] The height of the canvas.
     * @param {Function} [options.beforeDraw] The function called before drawing the image onto the canvas.
     * @returns {Promise} Returns a promise that resolves to the generated canvas element.
     */
    $toCanvas(options) {
      return new Promise((resolve, reject) => {
        if (!this.isConnected) {
          reject(new Error("The current element is not connected to the DOM."));
          return;
        }
        const canvas = document.createElement("canvas");
        let { width, height } = this;
        let scale = 1;
        if (isPlainObject(options) && (isPositiveNumber(options.width) || isPositiveNumber(options.height))) {
          ({ width, height } = getAdjustedSizes({
            aspectRatio: width / height,
            width: options.width,
            height: options.height
          }));
          scale = width / this.width;
        }
        canvas.width = width;
        canvas.height = height;
        if (!this.$canvas) {
          resolve(canvas);
          return;
        }
        const { $image } = this;
        if (!$image) {
          resolve(canvas);
          return;
        }
        $image.$ready().then((image) => {
          const context = canvas.getContext("2d");
          if (context) {
            const [a25, b20, c25, d24, e22, f17] = $image.$getTransform();
            const offsetX = -this.x;
            const offsetY = -this.y;
            const translateX = (offsetX * d24 - c25 * offsetY) / (a25 * d24 - c25 * b20);
            const translateY = (offsetY * a25 - b20 * offsetX) / (a25 * d24 - c25 * b20);
            let newE = a25 * translateX + c25 * translateY + e22;
            let newF = b20 * translateX + d24 * translateY + f17;
            let destWidth = image.naturalWidth;
            let destHeight = image.naturalHeight;
            if (scale !== 1) {
              newE *= scale;
              newF *= scale;
              destWidth *= scale;
              destHeight *= scale;
            }
            const centerX = destWidth / 2;
            const centerY = destHeight / 2;
            context.fillStyle = "transparent";
            context.fillRect(0, 0, width, height);
            if (isPlainObject(options) && isFunction(options.beforeDraw)) {
              options.beforeDraw.call(this, context, canvas);
            }
            context.save();
            const radii = resolveBorderRadius(this.borderRadius, width, height, scale);
            if (radii.some(([rx, ry]) => rx > 0 && ry > 0)) {
              const [[tlx, tly], [trx, tryy], [brx, bry], [blx, bly]] = radii;
              const half = Math.PI / 2;
              context.beginPath();
              context.moveTo(tlx, 0);
              context.lineTo(width - trx, 0);
              context.ellipse(width - trx, tryy, trx, tryy, 0, -half, 0);
              context.lineTo(width, height - bry);
              context.ellipse(width - brx, height - bry, brx, bry, 0, 0, half);
              context.lineTo(blx, height);
              context.ellipse(blx, height - bly, blx, bly, 0, half, Math.PI);
              context.lineTo(0, tly);
              context.ellipse(tlx, tly, tlx, tly, 0, Math.PI, Math.PI + half);
              context.closePath();
              context.clip();
            }
            context.translate(centerX, centerY);
            context.transform(a25, b20, c25, d24, newE, newF);
            context.translate(-centerX, -centerY);
            context.drawImage(image, 0, 0, destWidth, destHeight);
            context.restore();
          }
          resolve(canvas);
        }).catch(reject);
      });
    }
  };
  CropperSelection.$name = CROPPER_SELECTION;
  CropperSelection.$version = "2.3.1";

  // node_modules/@cropper/element-grid/dist/element-grid.esm.raw.js
  var style7 = `:host{display:flex;flex-direction:column;position:relative;touch-action:none;-webkit-user-select:none;-moz-user-select:none;user-select:none}:host([bordered]){border:1px dashed var(--theme-color)}:host([covered]){bottom:0;left:0;position:absolute;right:0;top:0}:host>span{display:flex;flex:1}:host>span+span{border-top:1px dashed var(--theme-color)}:host>span>span{flex:1}:host>span>span+span{border-left:1px dashed var(--theme-color)}`;
  var CropperGrid = class extends CropperElement {
    constructor() {
      super(...arguments);
      this.$style = style7;
      this.bordered = false;
      this.columns = 3;
      this.covered = false;
      this.rows = 3;
      this.slottable = false;
      this.themeColor = "rgba(238, 238, 238, 0.5)";
    }
    static get observedAttributes() {
      return super.observedAttributes.concat([
        "bordered",
        "columns",
        "covered",
        "rows"
      ]);
    }
    $propertyChangedCallback(name, oldValue, newValue) {
      if (Object.is(newValue, oldValue)) {
        return;
      }
      super.$propertyChangedCallback(name, oldValue, newValue);
      if (name === "rows" || name === "columns") {
        this.$nextTick(() => {
          this.$render();
        });
      }
    }
    connectedCallback() {
      super.connectedCallback();
      this.$render();
    }
    $render() {
      const shadow = this.$getShadowRoot();
      const fragment = document.createDocumentFragment();
      for (let i21 = 0; i21 < this.rows; i21 += 1) {
        const row = document.createElement("span");
        row.setAttribute("data-cropper-grid-row", "");
        row.setAttribute("role", "row");
        for (let j16 = 0; j16 < this.columns; j16 += 1) {
          const column = document.createElement("span");
          column.setAttribute("role", "gridcell");
          row.appendChild(column);
        }
        fragment.appendChild(row);
      }
      if (shadow) {
        shadow.querySelectorAll("[data-cropper-grid-row]").forEach((row) => row.remove());
        shadow.appendChild(fragment);
      }
    }
  };
  CropperGrid.$name = CROPPER_GIRD;
  CropperGrid.$version = "2.3.1";

  // node_modules/@cropper/element-crosshair/dist/element-crosshair.esm.raw.js
  var style8 = `:host{display:inline-block;height:1em;position:relative;touch-action:none;-webkit-user-select:none;-moz-user-select:none;user-select:none;vertical-align:middle;width:1em}:host:after,:host:before{background-color:var(--theme-color);content:"";display:block;position:absolute}:host:before{height:1px;left:0;top:50%;transform:translateY(-50%);width:100%}:host:after{height:100%;left:50%;top:0;transform:translateX(-50%);width:1px}:host([centered]){left:50%;position:absolute;top:50%;transform:translate(-50%,-50%)}`;
  var CropperCrosshair = class extends CropperElement {
    constructor() {
      super(...arguments);
      this.$style = style8;
      this.centered = false;
      this.slottable = false;
      this.themeColor = "rgba(238, 238, 238, 0.5)";
    }
    static get observedAttributes() {
      return super.observedAttributes.concat([
        "centered"
      ]);
    }
  };
  CropperCrosshair.$name = CROPPER_CROSSHAIR;
  CropperCrosshair.$version = "2.3.1";

  // node_modules/@cropper/element-viewer/dist/element-viewer.esm.raw.js
  var style9 = `:host{display:block;height:100%;overflow:hidden;position:relative;width:100%}`;
  var canvasCache4 = /* @__PURE__ */ new WeakMap();
  var imageCache2 = /* @__PURE__ */ new WeakMap();
  var selectionCache = /* @__PURE__ */ new WeakMap();
  var sourceImageCache = /* @__PURE__ */ new WeakMap();
  var RESIZE_BOTH = "both";
  var RESIZE_HORIZONTAL = "horizontal";
  var RESIZE_VERTICAL = "vertical";
  var RESIZE_NONE = "none";
  var CropperViewer = class extends CropperElement {
    constructor() {
      super(...arguments);
      this.$onSelectionChange = null;
      this.$onSourceImageLoad = null;
      this.$onSourceImageTransform = null;
      this.$scale = 1;
      this.$style = style9;
      this.resize = RESIZE_VERTICAL;
      this.selection = "";
      this.slottable = false;
    }
    set $canvas(element) {
      canvasCache4.set(this, element);
    }
    get $canvas() {
      return canvasCache4.get(this);
    }
    set $image(element) {
      imageCache2.set(this, element);
    }
    get $image() {
      return imageCache2.get(this);
    }
    set $sourceImage(element) {
      sourceImageCache.set(this, element);
    }
    get $sourceImage() {
      return sourceImageCache.get(this);
    }
    set $selection(element) {
      selectionCache.set(this, element);
    }
    get $selection() {
      return selectionCache.get(this);
    }
    static get observedAttributes() {
      return super.observedAttributes.concat([
        "resize",
        "selection"
      ]);
    }
    connectedCallback() {
      var _a, _b;
      super.connectedCallback();
      let $selection = null;
      if (this.selection) {
        $selection = (_b = (_a = getRootDocument(this)) === null || _a === void 0 ? void 0 : _a.querySelector(this.selection)) !== null && _b !== void 0 ? _b : null;
      } else {
        $selection = this.closest(this.$getTagNameOf(CROPPER_SELECTION));
      }
      if (isElement($selection)) {
        this.$selection = $selection;
        this.$onSelectionChange = this.$handleSelectionChange.bind(this);
        on2($selection, EVENT_CHANGE, this.$onSelectionChange);
        const $canvas = $selection.closest(this.$getTagNameOf(CROPPER_CANVAS));
        if ($canvas) {
          this.$canvas = $canvas;
          const $sourceImage = $canvas.querySelector(this.$getTagNameOf(CROPPER_IMAGE));
          if ($sourceImage) {
            this.$sourceImage = $sourceImage;
            this.$image = $sourceImage.cloneNode(true);
            this.$getShadowRoot().appendChild(this.$image);
            this.$onSourceImageLoad = this.$handleSourceImageLoad.bind(this);
            this.$onSourceImageTransform = this.$handleSourceImageTransform.bind(this);
            on2($sourceImage.$image, EVENT_LOAD, this.$onSourceImageLoad);
            on2($sourceImage, EVENT_TRANSFORM, this.$onSourceImageTransform);
          }
        }
        this.$render();
      }
    }
    disconnectedCallback() {
      const { $image, $selection, $sourceImage } = this;
      if ($selection && this.$onSelectionChange) {
        off($selection, EVENT_CHANGE, this.$onSelectionChange);
        this.$onSelectionChange = null;
      }
      if ($sourceImage && this.$onSourceImageLoad) {
        off($sourceImage.$image, EVENT_LOAD, this.$onSourceImageLoad);
        this.$onSourceImageLoad = null;
      }
      if ($sourceImage && this.$onSourceImageTransform) {
        off($sourceImage, EVENT_TRANSFORM, this.$onSourceImageTransform);
        this.$onSourceImageTransform = null;
      }
      const shadow = this.$getShadowRoot();
      if ($image && (shadow === null || shadow === void 0 ? void 0 : shadow.contains($image))) {
        shadow.removeChild($image);
      }
      super.disconnectedCallback();
    }
    $handleSelectionChange(event) {
      this.$render(event.defaultPrevented ? this.$selection : event.detail);
    }
    $handleSourceImageLoad() {
      const { $image, $sourceImage } = this;
      const oldSrc = $image.getAttribute("src");
      const newSrc = $sourceImage.getAttribute("src");
      if (newSrc && newSrc !== oldSrc) {
        $image.setAttribute("src", newSrc);
        $image.$ready(() => {
          this.$render();
        });
      }
    }
    $handleSourceImageTransform(event) {
      this.$render(void 0, event.detail.matrix);
    }
    $render(selection, matrix) {
      const { $canvas, $selection } = this;
      if (!selection && !$selection.hidden) {
        selection = $selection;
      }
      if (!selection || selection.x === 0 && selection.y === 0 && selection.width === 0 && selection.height === 0) {
        selection = {
          x: 0,
          y: 0,
          width: $canvas.offsetWidth,
          height: $canvas.offsetHeight
        };
      }
      const { x: x16, y: y16, width, height } = selection;
      const styles = {};
      const { clientWidth, clientHeight } = this;
      let newWidth = clientWidth;
      let newHeight = clientHeight;
      let scale = NaN;
      switch (this.resize) {
        case RESIZE_BOTH:
          scale = 1;
          newWidth = width;
          newHeight = height;
          styles.width = width;
          styles.height = height;
          break;
        case RESIZE_HORIZONTAL:
          scale = height > 0 ? clientHeight / height : 0;
          newWidth = width * scale;
          styles.width = newWidth;
          break;
        case RESIZE_VERTICAL:
          scale = width > 0 ? clientWidth / width : 0;
          newHeight = height * scale;
          styles.height = newHeight;
          break;
        case RESIZE_NONE:
        default:
          if (clientWidth > 0) {
            scale = width > 0 ? clientWidth / width : 0;
          } else if (clientHeight > 0) {
            scale = height > 0 ? clientHeight / height : 0;
          }
      }
      this.$scale = scale;
      styles.borderRadius = Number.isFinite(scale) && scale > 0 ? ($selection.borderRadius || "").replace(/(-?\d*\.?\d+)px/g, (_13, value) => `${parseFloat(value) * scale}px`) : $selection.borderRadius;
      this.$setStyles(styles);
      if (this.$sourceImage) {
        setTimeout(() => {
          this.$transformImageByOffset(matrix !== null && matrix !== void 0 ? matrix : this.$sourceImage.$getTransform(), -x16, -y16);
        });
      }
    }
    $transformImageByOffset(matrix, x16, y16) {
      const { $image, $scale, $sourceImage } = this;
      if ($sourceImage && $image && $scale >= 0) {
        const [a25, b20, c25, d24, e22, f17] = matrix;
        const translateX = (x16 * d24 - c25 * y16) / (a25 * d24 - c25 * b20);
        const translateY = (y16 * a25 - b20 * x16) / (a25 * d24 - c25 * b20);
        const newE = a25 * translateX + c25 * translateY + e22;
        const newF = b20 * translateX + d24 * translateY + f17;
        $sourceImage.$ready((image) => {
          this.$setStyles.call($image, {
            width: image.naturalWidth * $scale,
            height: image.naturalHeight * $scale
          });
        });
        $image.$setTransform(a25, b20, c25, d24, newE * $scale, newF * $scale);
      }
    }
  };
  CropperViewer.$name = CROPPER_VIEWER;
  CropperViewer.$version = "2.3.1";

  // node_modules/cropperjs/dist/cropper.esm.raw.js
  var DEFAULT_TEMPLATE = '<cropper-canvas background><cropper-image rotatable scalable skewable translatable></cropper-image><cropper-shade hidden></cropper-shade><cropper-handle action="select" plain></cropper-handle><cropper-selection initial-coverage="0.5" movable resizable><cropper-grid role="grid" bordered covered></cropper-grid><cropper-crosshair centered></cropper-crosshair><cropper-handle action="move" theme-color="rgba(255, 255, 255, 0.35)"></cropper-handle><cropper-handle action="n-resize"></cropper-handle><cropper-handle action="e-resize"></cropper-handle><cropper-handle action="s-resize"></cropper-handle><cropper-handle action="w-resize"></cropper-handle><cropper-handle action="ne-resize"></cropper-handle><cropper-handle action="nw-resize"></cropper-handle><cropper-handle action="se-resize"></cropper-handle><cropper-handle action="sw-resize"></cropper-handle></cropper-selection></cropper-canvas>';
  var REGEXP_ALLOWED_ELEMENTS = /^(img|canvas)$/;
  var REGEXP_BLOCKED_TAGS = /<(\/?(?:script|style)[^>]*)>/gi;
  var DEFAULT_OPTIONS = {
    template: DEFAULT_TEMPLATE
  };
  CropperCanvas.$define();
  CropperCrosshair.$define();
  CropperGrid.$define();
  CropperHandle.$define();
  CropperImage.$define();
  CropperSelection.$define();
  CropperShade.$define();
  CropperViewer.$define();
  var Cropper = class {
    /**
     * Create a new Cropper.
     * @param {HTMLImageElement|HTMLCanvasElement|string} element - The target image or canvas element to crop.
     * @param {CropperOptions} [options] - The configuration options.
     */
    constructor(element, options) {
      var _a;
      this.options = DEFAULT_OPTIONS;
      if (isString(element)) {
        element = document.querySelector(element);
      }
      if (!isElement(element) || !REGEXP_ALLOWED_ELEMENTS.test(element.localName)) {
        throw new Error("The first argument is required and must be an <img> or <canvas> element.");
      }
      this.element = element;
      options = Object.assign(Object.assign({}, DEFAULT_OPTIONS), options);
      this.options = options;
      let { container } = options;
      if (container) {
        if (isString(container)) {
          container = (_a = getRootDocument(element)) === null || _a === void 0 ? void 0 : _a.querySelector(container);
        }
        if (!isElement(container)) {
          throw new Error("The `container` option must be an element or a valid selector.");
        }
      }
      if (!isElement(container)) {
        if (element.parentElement) {
          container = element.parentElement;
        } else {
          container = element.ownerDocument.body;
        }
      }
      this.container = container;
      const tagName = element.localName;
      let src = "";
      if (tagName === "img") {
        ({ src } = element);
      } else if (tagName === "canvas" && window.HTMLCanvasElement) {
        src = element.toDataURL();
      }
      const { template } = options;
      if (template && isString(template)) {
        const templateElement = document.createElement("template");
        const documentFragment = document.createDocumentFragment();
        templateElement.innerHTML = template.replace(REGEXP_BLOCKED_TAGS, "&lt;$1&gt;");
        documentFragment.appendChild(templateElement.content);
        Array.from(documentFragment.querySelectorAll(CROPPER_IMAGE)).forEach((image) => {
          image.setAttribute("src", src);
          image.setAttribute("alt", element.alt || "The image to crop");
          if (tagName === "img") {
            [
              "crossorigin",
              "decoding",
              "elementtiming",
              "fetchpriority",
              "loading",
              "referrerpolicy",
              "sizes",
              "srcset"
            ].forEach((attribute) => {
              if (element.hasAttribute(attribute)) {
                image.setAttribute(attribute, element.getAttribute(attribute) || "");
              }
            });
          }
        });
        if (element.parentElement) {
          element.style.display = "none";
          container.insertBefore(documentFragment, element.nextSibling);
        } else {
          container.appendChild(documentFragment);
        }
      }
    }
    getCropperCanvas() {
      return this.container.querySelector(CROPPER_CANVAS);
    }
    getCropperImage() {
      return this.container.querySelector(CROPPER_IMAGE);
    }
    getCropperSelection() {
      return this.container.querySelector(CROPPER_SELECTION);
    }
    getCropperSelections() {
      return this.container.querySelectorAll(CROPPER_SELECTION);
    }
    destroy() {
      var _a;
      const cropperCanvas = this.getCropperCanvas();
      if (cropperCanvas) {
        (_a = cropperCanvas.parentElement) === null || _a === void 0 ? void 0 : _a.removeChild(cropperCanvas);
      }
      if (this.element) {
        this.element.style.display = "";
      }
    }
  };
  Cropper.version = "2.3.1";

  // src/asset/cropper/filepond-cropper.js
  var CLASS = "yii2-filepond-cropper";
  var DEFAULT_ASPECT_RATIOS = ["free", "1:1", "16:9", "4:3", "3:2"];
  var DEFAULT_LABELS = {
    apply: "Apply",
    cancel: "Cancel",
    flipHorizontal: "Flip horizontal",
    flipVertical: "Flip vertical",
    free: "Free",
    reset: "Reset",
    rotateLeft: "Rotate left",
    rotateRight: "Rotate right",
    title: "Edit image",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out"
  };
  var ICONS = {
    flipHorizontal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v2m0 4v2m0 4v2m0 4v2"></path><path d="M9 6v12H3z"></path><path d="M15 6v12h6z"></path></svg>',
    flipVertical: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h2m4 0h2m4 0h2m4 0h2"></path><path d="M18 9H6V3z"></path><path d="M18 15H6v6z"></path></svg>',
    reset: '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>',
    rotateLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="10" y="10" width="11" height="11" rx="1.5"></rect><path d="M14 4H9a5 5 0 0 0-5 5v3"></path><polyline points="1 9 4 12 7 9"></polyline></svg>',
    rotateRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="10" width="11" height="11" rx="1.5"></rect><path d="M10 4h5a5 5 0 0 1 5 5v3"></path><polyline points="17 9 20 12 23 9"></polyline></svg>',
    zoomIn: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>',
    zoomOut: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>'
  };
  var INITIAL_COVERAGE = 0.8;
  var RESIZE_HANDLES = ["n", "e", "s", "w", "ne", "nw", "se", "sw"];
  var ZOOM_STEP = 0.1;
  var dialogCount = 0;
  var clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  function toOrientation(crop) {
    return { rotate: crop?.rotate ?? 0, flipX: crop?.flipX ?? false, flipY: crop?.flipY ?? false };
  }
  function isUpright({ rotate, flipX, flipY }) {
    return rotate === 0 && !flipX && !flipY;
  }
  function turnOrientation({ rotate, flipX, flipY }, degrees) {
    return { rotate: (rotate + degrees + 360) % 360, flipX, flipY };
  }
  function mirrorOrientation({ rotate, flipX, flipY }, horizontal) {
    const nextX = horizontal ? !flipX : flipX;
    const nextY = horizontal ? flipY : !flipY;
    const reversed = (360 - rotate) % 360;
    if (nextX && nextY) {
      return { rotate: (reversed + 180) % 360, flipX: false, flipY: false };
    }
    return { rotate: reversed, flipX: nextX, flipY: nextY };
  }
  function toOrientationMatrix({ rotate, flipX, flipY }) {
    const x16 = flipX ? -1 : 1;
    const y16 = flipY ? -1 : 1;
    return {
      0: [x16, 0, 0, y16],
      90: [0, x16, -y16, 0],
      180: [-x16, 0, 0, -y16],
      270: [0, -x16, y16, 0]
    }[rotate];
  }
  function toImageFrame(cropperImage) {
    const { naturalHeight, naturalWidth } = cropperImage.$image;
    const [a25, b20, c25, d24, e22, f17] = cropperImage.$getTransform();
    const quarterTurn = a25 === 0;
    const width = quarterTurn ? naturalHeight : naturalWidth;
    const height = quarterTurn ? naturalWidth : naturalHeight;
    const scaleX = Math.hypot(a25, c25);
    const scaleY = Math.hypot(b20, d24);
    return {
      x: (naturalWidth - width * scaleX) / 2 + e22,
      y: (naturalHeight - height * scaleY) / 2 + f17,
      width,
      height,
      scaleX,
      scaleY
    };
  }
  function parseAspectRatio(value) {
    if (typeof value === "number") {
      return value > 0 && Number.isFinite(value) ? value : null;
    }
    if (typeof value !== "string") {
      return null;
    }
    const parts = value.split(":").map(Number);
    if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
      return parts[0] / parts[1];
    }
    const ratio = Number(value);
    return ratio > 0 && Number.isFinite(ratio) ? ratio : null;
  }
  function createTemplate(aspectRatio) {
    const ratio = aspectRatio === null ? "" : ` aspect-ratio="${aspectRatio}"`;
    const handles = RESIZE_HANDLES.map((direction) => `<cropper-handle action="${direction}-resize"></cropper-handle>`).join("");
    return `<cropper-canvas background><cropper-image scalable translatable initial-fit="contain"></cropper-image><cropper-shade hidden></cropper-shade><cropper-handle action="select" plain></cropper-handle><cropper-selection initial-coverage="${INITIAL_COVERAGE}" movable resizable precise${ratio}><cropper-grid role="grid" covered></cropper-grid><cropper-crosshair centered></cropper-crosshair><cropper-handle action="move" theme-color="rgba(255, 255, 255, 0.35)"></cropper-handle>` + handles + "</cropper-selection></cropper-canvas>";
  }
  function createElement(tag, className) {
    const element = document.createElement(tag);
    element.className = className;
    return element;
  }
  function createButton(className, label, icon) {
    const button = createElement("button", className);
    button.type = "button";
    if (icon === void 0) {
      button.textContent = label;
    } else {
      button.innerHTML = icon;
      button.title = label;
      button.setAttribute("aria-label", label);
    }
    return button;
  }
  function fitAspectRatio({ x: x16, y: y16, width, height }, aspectRatio) {
    const fittedWidth = Math.min(width, height * aspectRatio);
    const fittedHeight = Math.min(height, width / aspectRatio);
    return {
      x: x16 + (width - fittedWidth) / 2,
      y: y16 + (height - fittedHeight) / 2,
      width: fittedWidth,
      height: fittedHeight
    };
  }
  function toSourceRectangle(selection, cropperImage, aspectRatio = null) {
    const frame = toImageFrame(cropperImage);
    const left = (selection.x - frame.x) / frame.scaleX;
    const top = (selection.y - frame.y) / frame.scaleY;
    const x16 = clamp(left, 0, frame.width);
    const y16 = clamp(top, 0, frame.height);
    const overlap = {
      x: x16,
      y: y16,
      width: clamp(left + selection.width / frame.scaleX, 0, frame.width) - x16,
      height: clamp(top + selection.height / frame.scaleY, 0, frame.height) - y16
    };
    const rect = aspectRatio === null ? overlap : fitAspectRatio(overlap, aspectRatio);
    return {
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    };
  }
  function toCanvasRectangle(rect, cropperImage) {
    const frame = toImageFrame(cropperImage);
    return {
      x: frame.x + rect.x * frame.scaleX,
      y: frame.y + rect.y * frame.scaleY,
      width: rect.width * frame.scaleX,
      height: rect.height * frame.scaleY
    };
  }
  function focusedElement() {
    let element = document.activeElement;
    while (element.shadowRoot?.activeElement) {
      element = element.shadowRoot.activeElement;
    }
    return element === document.body ? null : element;
  }
  function returnFocus(previous, opener) {
    setTimeout(() => {
      if (opener === null || !previous.isConnected || focusedElement() !== null) {
        return;
      }
      opener.focus({ preventScroll: true });
      if (focusedElement() !== opener) {
        previous.focus({ preventScroll: true });
      }
    });
  }
  function openCropDialog(file, settings, previousCrop, signal) {
    return new Promise((resolve, reject) => {
      const previousFocus = document.activeElement;
      const opener = focusedElement();
      const { labels } = settings;
      const previousRect = previousCrop?.rect ?? null;
      const objectUrl = URL.createObjectURL(file);
      const listeners = new AbortController();
      const titleId = `${CLASS}-title-${++dialogCount}`;
      const dialog = createElement("dialog", CLASS);
      const header = createElement("header", `${CLASS}__header`);
      const title = createElement("h2", `${CLASS}__title`);
      const body = createElement("div", `${CLASS}__body`);
      const image = createElement("img", `${CLASS}__image`);
      const footer = createElement("footer", `${CLASS}__footer`);
      const toolbar = createElement("div", `${CLASS}__toolbar`);
      const ratios = createElement("div", `${CLASS}__ratios`);
      const actions = createElement("div", `${CLASS}__actions`);
      const zoomOut = createButton(`${CLASS}__tool`, labels.zoomOut, ICONS.zoomOut);
      const zoomIn = createButton(`${CLASS}__tool`, labels.zoomIn, ICONS.zoomIn);
      const reset = createButton(`${CLASS}__tool`, labels.reset, ICONS.reset);
      const cancel = createButton(`${CLASS}__button`, labels.cancel);
      const apply = createButton(`${CLASS}__button ${CLASS}__button--primary`, labels.apply);
      const ratioButtons = [];
      let activeRatio = parseAspectRatio(previousCrop === null ? settings.aspectRatio : previousCrop.aspectRatio);
      let cropper = null;
      let orientation = toOrientation(null);
      let shown = null;
      const listen = (target, type, handler, once2 = false) => {
        target.addEventListener(type, handler, { once: once2, signal: listeners.signal });
      };
      const getImage = () => cropper === null ? null : cropper.getCropperImage();
      const getSelection = () => cropper === null ? null : cropper.getCropperSelection();
      const activateRatio = (active) => {
        ratioButtons.forEach((entry) => {
          entry.button.classList.toggle("is-active", entry === active);
          entry.button.setAttribute("aria-pressed", entry === active ? "true" : "false");
        });
      };
      const applyRatio = (ratio) => {
        const selection = getSelection();
        if (selection === null) {
          return;
        }
        const aspectRatio = ratio === null ? NaN : ratio;
        let { width, height } = selection;
        if (ratio !== null) {
          height = width / ratio;
          if (selection.parentElement !== null && height > selection.parentElement.offsetHeight) {
            height = selection.parentElement.offsetHeight * 0.8;
            width = height * ratio;
          }
        }
        selection.aspectRatio = aspectRatio;
        selection.$change(selection.x, selection.y, width, height, aspectRatio, true);
        selection.$center();
      };
      const restoreSelection = (cropperImage) => {
        const selection = getSelection();
        if (previousRect === null || selection === null) {
          return;
        }
        const rect = toCanvasRectangle(previousRect, cropperImage);
        selection.$change(rect.x, rect.y, rect.width, rect.height, activeRatio === null ? NaN : activeRatio, true);
      };
      const showOrientation = (cropperImage, next, scale, x16, y16) => {
        const [a25, b20, c25, d24] = toOrientationMatrix(next);
        const matrix = [a25 * scale, b20 * scale, c25 * scale, d24 * scale, x16, y16];
        cropperImage.$setTransform(matrix);
        if (cropperImage.$getTransform().some((value, index) => value !== matrix[index])) {
          return false;
        }
        orientation = next;
        return true;
      };
      const fitOrientation = (cropperImage, next) => {
        const { naturalHeight, naturalWidth } = cropperImage.$image;
        const { offsetHeight, offsetWidth } = cropperImage.parentElement;
        const quarterTurn = next.rotate % 180 !== 0;
        const scale = Math.min(
          offsetWidth / (quarterTurn ? naturalHeight : naturalWidth),
          offsetHeight / (quarterTurn ? naturalWidth : naturalHeight)
        );
        const x16 = (offsetWidth - naturalWidth) / 2;
        const y16 = (offsetHeight - naturalHeight) / 2;
        return showOrientation(cropperImage, next, scale, x16, y16);
      };
      const turn = (degrees) => {
        const selection = getSelection();
        if (selection === null || !fitOrientation(shown, turnOrientation(orientation, degrees))) {
          return;
        }
        const frame = toImageFrame(shown);
        const width = frame.width * frame.scaleX;
        const height = frame.height * frame.scaleY;
        const box = {
          x: frame.x + width * (1 - INITIAL_COVERAGE) / 2,
          y: frame.y + height * (1 - INITIAL_COVERAGE) / 2,
          width: width * INITIAL_COVERAGE,
          height: height * INITIAL_COVERAGE
        };
        const rect = activeRatio === null ? box : fitAspectRatio(box, activeRatio);
        selection.$change(rect.x, rect.y, rect.width, rect.height, activeRatio === null ? NaN : activeRatio, true);
      };
      const mirror = (horizontal) => {
        const selection = getSelection();
        if (selection === null) {
          return;
        }
        const [a25, b20, , , e22, f17] = shown.$getTransform();
        if (!showOrientation(shown, mirrorOrientation(orientation, horizontal), Math.hypot(a25, b20), e22, f17)) {
          return;
        }
        const { naturalHeight, naturalWidth } = shown.$image;
        const { x: x16, y: y16, width, height } = selection;
        selection.$change(
          horizontal ? naturalWidth + 2 * e22 - x16 - width : x16,
          horizontal ? y16 : naturalHeight + 2 * f17 - y16 - height,
          width,
          height,
          activeRatio === null ? NaN : activeRatio,
          true
        );
      };
      const restore = (cropperImage) => {
        const stored = toOrientation(previousCrop);
        if (isUpright(stored) || fitOrientation(cropperImage, stored)) {
          restoreSelection(cropperImage);
        }
        shown = cropperImage;
        orientationTools.forEach(([button]) => {
          button.disabled = false;
        });
      };
      const close = () => {
        listeners.abort();
        if (cropper !== null) {
          cropper.destroy();
        }
        URL.revokeObjectURL(objectUrl);
        dialog.close();
        dialog.remove();
        returnFocus(previousFocus, opener);
      };
      const finish = (result) => {
        close();
        resolve(result);
      };
      const confirm = () => {
        const cropperImage = getImage();
        const selection = getSelection();
        if (cropperImage === null || selection === null) {
          return;
        }
        const rect = toSourceRectangle(selection, cropperImage, activeRatio);
        if (rect.width === 0 || rect.height === 0) {
          return;
        }
        const crop = { rect, aspectRatio: activeRatio };
        finish(isUpright(orientation) ? crop : { ...crop, ...orientation });
      };
      const initializeCropper = () => {
        cropper = new Cropper(image, { template: createTemplate(activeRatio), ...settings.options });
        const cropperImage = getImage();
        if (cropperImage !== null) {
          cropperImage.$ready(() => {
            restore(cropperImage);
          });
        }
      };
      const zoom = (step) => {
        const cropperImage = getImage();
        if (cropperImage !== null) {
          cropperImage.$zoom(step);
        }
      };
      settings.aspectRatios.forEach((value) => {
        const ratio = parseAspectRatio(value);
        const button = createButton(`${CLASS}__ratio`, ratio === null ? labels.free : String(value));
        const entry = { button, ratio };
        listen(button, "click", () => {
          activeRatio = ratio;
          applyRatio(ratio);
          activateRatio(entry);
        });
        ratioButtons.push(entry);
        ratios.appendChild(button);
      });
      const orientationTools = settings.rotateFlip ? [
        [createButton(`${CLASS}__tool`, labels.rotateLeft, ICONS.rotateLeft), () => turn(-90)],
        [createButton(`${CLASS}__tool`, labels.rotateRight, ICONS.rotateRight), () => turn(90)],
        [createButton(`${CLASS}__tool`, labels.flipHorizontal, ICONS.flipHorizontal), () => mirror(true)],
        [createButton(`${CLASS}__tool`, labels.flipVertical, ICONS.flipVertical), () => mirror(false)]
      ] : [];
      orientationTools.forEach(([button, action]) => {
        button.disabled = true;
        listen(button, "click", action);
      });
      activateRatio(ratioButtons.find((entry) => entry.ratio === activeRatio));
      title.id = titleId;
      title.textContent = labels.title;
      image.alt = "";
      listen(image, "load", initializeCropper, true);
      listen(image, "error", () => finish(void 0));
      listen(zoomOut, "click", () => zoom(-ZOOM_STEP));
      listen(zoomIn, "click", () => zoom(ZOOM_STEP));
      listen(reset, "click", () => finish(null));
      listen(cancel, "click", () => finish(void 0));
      listen(apply, "click", confirm);
      listen(dialog, "cancel", (event) => {
        event.preventDefault();
        finish(void 0);
      });
      listen(signal, "abort", () => {
        close();
        reject(signal.reason);
      });
      header.appendChild(title);
      body.appendChild(image);
      toolbar.append(zoomOut, zoomIn, ...orientationTools.map(([button]) => button), reset);
      if (ratioButtons.length > 0) {
        toolbar.appendChild(ratios);
      }
      actions.append(cancel, apply);
      footer.append(toolbar, actions);
      dialog.append(header, body, footer);
      dialog.setAttribute("aria-labelledby", titleId);
      document.body.appendChild(dialog);
      dialog.showModal();
      image.src = objectUrl;
    });
  }
  function createSettings(props) {
    return {
      aspectRatio: props.aspectRatio,
      aspectRatios: Array.isArray(props.aspectRatios) ? props.aspectRatios : DEFAULT_ASPECT_RATIOS,
      labels: { ...DEFAULT_LABELS, ...props.labels },
      options: { ...props.options },
      rotateFlip: props.rotateFlip !== false
    };
  }
  function isCroppable(file) {
    return file instanceof Blob && /^image\/(?!svg)/.test(file.type);
  }
  var CropperTransform = tt({
    name: "CropperTransform",
    props: {
      actionTransform: "editMedia",
      aspectRatio: null,
      aspectRatios: DEFAULT_ASPECT_RATIOS,
      labels: {},
      options: {},
      rotateFlip: true,
      openEditor: openCropDialog
    },
    factory: ({ props }, { updateEntry }) => ({
      canTransformEntry: (entry) => isCroppable(entry.file),
      transformEntry: async (entry, { signal }) => {
        const crop = await props.openEditor(entry.file, createSettings(props), entry.state.crop ?? null, signal);
        if (crop !== void 0) {
          updateEntry(entry, { state: { crop } });
        }
        return null;
      }
    })
  });

  // src/asset/pdf/filepond-pdf-preview.js
  var PDF_TYPE = "application/pdf";
  var DEFAULT_HEIGHT = 320;
  var DEFAULT_LABELS2 = Object.freeze({ title: "PDF preview" });
  var VIEWER_PARAMETERS = "toolbar=0&view=FitH";
  var liveUrls = /* @__PURE__ */ new Set();
  var blobFramesBlocked = false;
  function isViewerEnabled() {
    return globalThis.navigator?.pdfViewerEnabled === true;
  }
  function isPdfFile(file) {
    return file instanceof File && file.type === PDF_TYPE;
  }
  function toDocumentUrl(value) {
    if (typeof value !== "string" || value === "") {
      return null;
    }
    let url;
    try {
      url = new URL(value, document.baseURI);
    } catch {
      return null;
    }
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  }
  function toViewerUrl(url) {
    return url.includes("#") ? url : `${url}#${VIEWER_PARAMETERS}`;
  }
  function previewUrl(entry) {
    const src = entry.extensionState?.PdfPreview?.src;
    if (!isViewerEnabled() || typeof src !== "string") {
      return null;
    }
    if (entry.file === void 0) {
      return entry.type === PDF_TYPE ? src : null;
    }
    return isPdfFile(entry.file) && liveUrls.has(src) ? src : null;
  }
  function createPdfSettings(options) {
    const height = Number(options?.height);
    return {
      height: Number.isFinite(height) && height > 0 ? height : DEFAULT_HEIGHT,
      labels: { ...DEFAULT_LABELS2, ...options?.labels }
    };
  }
  function appendEntryPdfView(template, options) {
    const { height, labels } = createPdfSettings(options);
    t6(template).find("entry").append({
      if: {
        test: ({ entry }) => previewUrl(entry) !== null,
        then: {
          key: "entry-pdf-preview",
          tag: "iframe",
          attrs: ({ entry }) => ({
            part: "entry-pdf-preview",
            title: labels.title,
            height: `${height}`,
            tabindex: "-1",
            loading: "lazy",
            src: toViewerUrl(previewUrl(entry))
          })
        }
      }
    });
    return template;
  }
  function revoke(url) {
    liveUrls.delete(url);
    URL.revokeObjectURL(url);
  }
  function blocksBlobFrames({ blockedURI, disposition, effectiveDirective }) {
    return disposition === "enforce" && effectiveDirective === "frame-src" && /^blob(:|$)/.test(blockedURI);
  }
  var PdfPreview = z8({
    name: "PdfPreview",
    type: "resource",
    props: {},
    factory: (_13, { getEntries, on: on3, setEntryExtensionState }) => {
      const previews = /* @__PURE__ */ new Map();
      function release(id) {
        const url = previews.get(id);
        if (url !== void 0) {
          previews.delete(id);
          revoke(url);
        }
      }
      function track(entry) {
        release(entry.id);
        if (blobFramesBlocked || !isViewerEnabled() || !isPdfFile(entry.file)) {
          return;
        }
        const url = URL.createObjectURL(entry.file);
        liveUrls.add(url);
        previews.set(entry.id, url);
        setEntryExtensionState(entry, { src: url });
      }
      function onViolation(event) {
        if (!blocksBlobFrames(event)) {
          return;
        }
        blobFramesBlocked = true;
        getEntries().filter((entry) => previews.has(entry.id)).forEach((entry) => {
          release(entry.id);
          setEntryExtensionState(entry, { src: null });
        });
      }
      const unsubscribe = [on3("updateEntryData", track), on3("removeEntry", ({ entry }) => release(entry.id))];
      document.addEventListener("securitypolicyviolation", onViolation);
      getEntries().forEach(track);
      return {
        destroy() {
          document.removeEventListener("securitypolicyviolation", onViolation);
          unsubscribe.forEach((stop) => stop());
          [...previews.keys()].forEach(release);
        }
      };
    }
  });

  // src/asset/widget/filepond-widget.js
  function adaptExtension(extension, { context, props }) {
    return Object.defineProperties(
      (manager) => {
        const instance = extension(context(manager));
        const { setProps } = instance;
        instance.setProps = (values) => setProps(props(values));
        return instance;
      },
      { name: { value: extension.name }, type: { value: extension.type } }
    );
  }
  function matchExtensionToType(file, source) {
    const extension = file.type === source.type ? void 0 : z7(file.type, { jpeg: "jpg" });
    return extension === void 0 ? file : A14(file, `${P9(file.name)}${extension}`);
  }
  var RenamingImageBitmapTransform = adaptExtension($12, {
    context: (manager) => ({
      ...manager,
      updateEntry: (entry, ...updates) => manager.updateEntry(
        entry,
        ...updates.map((update) => update.file instanceof File ? { ...update, file: matchExtensionToType(update.file, entry.file) } : update)
      )
    }),
    props: (values) => values
  });
  var EXTENSIONS = Object.freeze({
    FileExtensionValidator: N8,
    FileMimeTypeValidator: I16,
    FileNameTransform: b18,
    FileSizeValidator: p23,
    ImageBitmapTransform: RenamingImageBitmapTransform,
    ListCountValidator: d22,
    ListSizeValidator: _12,
    MediaResolutionValidator: b19
  });
  function holdsFile(entry) {
    return entry.file instanceof File;
  }
  function postsFile(entry) {
    return !Object.hasOwn(entry.state, "value") && holdsFile(entry);
  }
  var decoratedHandlers = /* @__PURE__ */ new WeakMap();
  function syncCropField(element, field) {
    const controller = new AbortController();
    const { signal } = controller;
    const crops = /* @__PURE__ */ new WeakMap();
    let posted;
    function remember(entries) {
      entries.filter(holdsFile).forEach(({ file, state }) => crops.set(file, state.crop));
    }
    function write() {
      const files = posted.map((file) => ({ name: file.name, size: file.size, crop: crops.get(file) ?? null }));
      field.value = files.some(({ crop }) => crop !== null) ? JSON.stringify(files) : "";
    }
    function decorate() {
      const { onChange } = element.ValueCallbackStore ?? {};
      if (typeof onChange !== "function") {
        throw new Error(
          "FilePond exposes no ValueCallbackStore.onChange handler, so the crop field cannot follow the posted files."
        );
      }
      const original = decoratedHandlers.get(onChange) ?? onChange;
      const decorated = (list, ...rest) => {
        if (!signal.aborted) {
          posted = list.filter((value) => value instanceof File);
          write();
        }
        return original(list, ...rest);
      };
      remember(element.currentEntries);
      posted = element.currentEntries.filter(postsFile).map(({ file }) => file);
      write();
      decoratedHandlers.set(decorated, original);
      element.ValueCallbackStore = { onChange: decorated };
    }
    signal.addEventListener("abort", element.on("updateEntries", (entries) => {
      remember(entries);
      write();
    }));
    element.addEventListener("connected", decorate, { signal });
    decorate();
    return controller;
  }
  var DisabledStateSync = z8({
    name: "DisabledStateSync",
    type: "view",
    props: { disabled: false, onChange: void 0 },
    factory: ({ didSetProps }) => {
      didSetProps(({ disabled, onChange }) => onChange?.(disabled));
      return { destroy() {
      } };
    }
  });
  var instances = /* @__PURE__ */ new Map();
  var snapshots = /* @__PURE__ */ new WeakMap();
  var restoredAttributes = /* @__PURE__ */ new WeakMap();
  var defined = false;
  function toEncodedValue(entry) {
    const { crop, value } = entry.state;
    if (!holdsFile(entry) || typeof value !== "string" || !value.startsWith("data:")) {
      return value;
    }
    return {
      name: entry.name,
      type: entry.type,
      data: value.slice(value.indexOf(",") + 1),
      metadata: crop ? { crop } : {}
    };
  }
  function toFormValue(value) {
    return typeof value === "object" && !Array.isArray(value) ? JSON.stringify(value) : `${value}`;
  }
  function mirrorValues(element) {
    const controller = new AbortController();
    const { signal } = controller;
    const inputs = [];
    let disabled = false;
    let values = [];
    function sync() {
      while (inputs.length > values.length) {
        inputs.pop().remove();
      }
      while (inputs.length < values.length) {
        const input = document.createElement("input");
        input.type = "hidden";
        inputs.push(input);
      }
      const form = element.getAttribute("form");
      inputs.forEach((input, index) => {
        input.name = element.getAttribute("name") ?? "filepond";
        input.value = toFormValue(values[index]);
        input.disabled = disabled || element.hasAttribute("disabled");
        if (form === null) {
          input.removeAttribute("form");
        } else {
          input.setAttribute("form", form);
        }
      });
      element.after(...inputs);
    }
    function onChange(list) {
      values = [...list];
      sync();
      element.checkValidity();
      element.dispatchEvent(new CustomEvent("change"));
    }
    function store() {
      element.ValueCallbackStore = { entryToValue: toEncodedValue, onChange };
    }
    const observer = new MutationObserver(sync);
    const options = { signal };
    observer.observe(element, { attributeFilter: ["disabled", "form", "name"] });
    element.addEventListener(
      "connected",
      () => {
        store();
        sync();
      },
      options
    );
    element.addEventListener("disconnected", () => inputs.forEach((input) => input.remove()), options);
    signal.addEventListener("abort", () => {
      observer.disconnect();
      inputs.forEach((input) => input.remove());
    });
    store();
    return {
      controller,
      extension: [
        DisabledStateSync,
        {
          onChange: (state) => {
            disabled = state;
            if (!signal.aborted) {
              sync();
            }
          }
        }
      ]
    };
  }
  var STORE_NODES = Object.freeze(["entry-store-state", "file-store-spring"]);
  function createTemplate2(encoded, pdfPreview = null) {
    const template = ge2(Tt2(), { enableReset: false });
    if (encoded) {
      STORE_NODES.forEach((key) => t6(template).remove(key));
    }
    return pdfPreview ? appendEntryPdfView(template, pdfPreview) : template;
  }
  function toEntry({ pdf, poster, value, ...file }) {
    const entry = { ...file, state: { value } };
    const src = toDocumentUrl(pdf);
    if (poster) {
      entry.extensionState = { EntryListView: { poster } };
    }
    if (src !== null) {
      entry.extensionState = { ...entry.extensionState, PdfPreview: { src } };
    }
    return entry;
  }
  function acceptsOneFile(element) {
    return element.maxFiles === 1;
  }
  function replacing(element) {
    return {
      props: (values) => acceptsOneFile(element) ? { ...values, preventAddEntries: false } : values,
      replace: (manager) => ({
        ...manager,
        insertEntries: (entries, index) => {
          if (acceptsOneFile(element) && [entries].flat().length > 0) {
            manager.removeEntries();
          }
          manager.insertEntries(entries, index);
        }
      })
    };
  }
  function createReplacingExtensions(element) {
    const { props, replace } = replacing(element);
    const keep = (manager) => manager;
    return [
      adaptExtension(L6, { context: replace, props }),
      adaptExtension(w16, { context: replace, props }),
      adaptExtension(h18, { context: keep, props }),
      adaptExtension(v15, { context: keep, props })
    ];
  }
  function hasFocus(element) {
    return element.contains(element.getRootNode().activeElement ?? null);
  }
  function toPastedFiles(transfer) {
    return Array.from(transfer.files, (file) => {
      if (file.name !== "") {
        return file;
      }
      const name = file.type.startsWith("image/") ? "image" : "file";
      return A14(file, `${name}${z7(file.type, { jpeg: "jpg" }) ?? ""}`);
    });
  }
  function createPasteSource(element) {
    const { props, replace } = replacing(element);
    const insertFiles = (manager) => ({
      ...manager,
      insertEntries: (entries, index) => manager.insertEntries(
        [entries].flat().flatMap(({ origin, src }) => toPastedFiles(src).map((file) => ({ src: file, origin }))),
        index
      )
    });
    return [
      adaptExtension(v16, { context: (manager) => insertFiles(replace(manager)), props }),
      { shouldHandlePaste: () => hasFocus(element) && !element.matches(":disabled") }
    ];
  }
  function createExtensions(config) {
    const { cropper, encoded, extensions, pdfPreview } = config;
    const list = Object.entries(extensions ?? {}).map(([name, options]) => {
      if (!Object.hasOwn(EXTENSIONS, name)) {
        throw new Error(`FilePond extension "${name}" is not supported.`);
      }
      return [EXTENSIONS[name], options];
    });
    if (cropper) {
      const { inputId, ...options } = cropper;
      list.push([CropperTransform, options]);
    }
    if (pdfPreview) {
      list.push(PdfPreview);
    }
    if (encoded === true) {
      list.push([y13, { shouldStore: () => true }]);
    }
    return list;
  }
  function findCropField(config) {
    const inputId = config.cropper?.inputId;
    if (!inputId) {
      return null;
    }
    const field = document.getElementById(inputId);
    if (field === null) {
      throw new Error(`FilePond crop input "${inputId}" was not found.`);
    }
    return field;
  }
  function toFileList(entries) {
    const transfer = new DataTransfer();
    entries.filter(holdsFile).forEach(({ file }) => transfer.items.add(file));
    return transfer.files;
  }
  function exposeFiles(element) {
    Object.defineProperty(element, "files", { get: () => toFileList(element.currentEntries) });
  }
  function rebuildInput(element) {
    const input = document.createElement("input");
    input.type = "file";
    for (const name of ["id", "name", "accept", "required", "disabled"]) {
      if (element.hasAttribute(name)) {
        input.setAttribute(name, element.getAttribute(name));
      }
    }
    input.multiple = element.multiple;
    return input;
  }
  var MANAGED_ATTRIBUTES = Object.freeze(["aria-description", "dragging", "noattribution"]);
  var INPUT_ATTRIBUTES = Object.freeze(["id", "name", "required", "disabled", "accept", "webkitdirectory"]);
  function hostAttributes(element, input) {
    return Array.from(element.attributes, ({ name, value }) => [name, value]).filter(
      ([name]) => !MANAGED_ATTRIBUTES.includes(name) && !(INPUT_ATTRIBUTES.includes(name) && input.hasAttribute(name))
    );
  }
  function wrap(input) {
    const element = document.createElement("file-pond");
    const { nextSibling, parentNode } = input;
    for (const [name, value] of restoredAttributes.get(input) ?? [["class", "filepond"]]) {
      element.setAttribute(name, value);
    }
    element.append(input);
    parentNode.insertBefore(element, nextSibling);
    return element;
  }
  function mount(id) {
    const target = document.getElementById(id);
    if (target === null) {
      throw new Error(`FilePond input "${id}" was not found.`);
    }
    if (target.localName === "file-pond") {
      return { element: target, input: snapshots.get(target) ?? rebuildInput(target) };
    }
    if (!target.matches('input[type="file"]')) {
      throw new Error(`Element "${id}" is not a file input.`);
    }
    const input = target.cloneNode();
    return { element: target.closest("file-pond") ?? wrap(target), input };
  }
  function define() {
    if (defined) {
      return;
    }
    document.querySelectorAll('file-pond > input[type="file"][id]').forEach((input) => {
      snapshots.set(input.parentElement, input.cloneNode());
    });
    U10({});
    defined = true;
  }
  function setLocale(element, locale) {
    let current = locale;
    Object.defineProperty(element, "locale", {
      get: () => current,
      set(value) {
        current = value;
        Reflect.set(Object.getPrototypeOf(element), "locale", value, element);
      }
    });
    element.locale = locale;
  }
  function restoreOnReset(element, entries) {
    const controller = new AbortController();
    const { form } = element;
    if (form && entries.length > 0) {
      form.addEventListener(
        "reset",
        (event) => {
          setTimeout(() => {
            if (!event.defaultPrevented && !controller.signal.aborted) {
              element.entries = entries.map(toEntry);
            }
          });
        },
        { signal: controller.signal }
      );
    }
    return controller;
  }
  function configure(element, config, extensions, cropField) {
    const encoded = config.encoded === true;
    const controllers = [];
    const list = [...extensions];
    if (config.paste !== false) {
      list.push(createPasteSource(element));
    }
    list.push(...createReplacingExtensions(element));
    if (encoded) {
      const { controller, extension } = mirrorValues(element);
      controllers.push(controller);
      list.push(extension);
    }
    element.extensions = list;
    element.EntryListView = { template: createTemplate2(encoded, config.pdfPreview) };
    if (cropField !== null && !encoded) {
      controllers.push(syncCropField(element, cropField));
    }
    if (config.workersUrl) {
      element.workersURL = config.workersUrl.replace(/\/+$/, "");
    }
    exposeFiles(element);
    element.noAttribution = config.noAttribution === true;
    setLocale(element, config.locale ?? f15);
    const entries = config.entries ?? [];
    element.entries = entries.map(toEntry);
    controllers.push(restoreOnReset(element, entries));
    return controllers;
  }
  function get(id) {
    return instances.get(id)?.element ?? null;
  }
  function destroy(id) {
    const instance = instances.get(id);
    if (instance === void 0) {
      return false;
    }
    instances.delete(id);
    instance.controllers.forEach((controller) => controller.abort());
    restoredAttributes.set(instance.input, hostAttributes(instance.element, instance.input));
    instance.element.replaceWith(instance.input);
    return true;
  }
  function create(id, config = {}) {
    const extensions = createExtensions(config);
    const cropField = findCropField(config);
    destroy(id);
    const { element, input } = mount(id);
    define();
    instances.set(id, { element, input, controllers: configure(element, config, extensions, cropField) });
    return element;
  }
  window.yii2FilePond = { create, destroy, get };
})();
