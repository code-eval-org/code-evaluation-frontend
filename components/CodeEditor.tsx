"use client";

import type { ReactCodeMirrorProps } from "@uiw/react-codemirror";
import { indentWithTab } from "@codemirror/commands";
import { indentUnit } from "@codemirror/language";
import { python } from "@codemirror/lang-python";
import { EditorView, keymap } from "@codemirror/view";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef } from "react";

const CodeMirror = dynamic<ReactCodeMirrorProps>(
  () => import("@uiw/react-codemirror").then((module) => module.default),
  {
    ssr: false,
    loading: () => <div className="editor-loading">Loading Python editor…</div>,
  },
);

const editorTheme = EditorView.theme(
  {
    "&": {
      height: "100%",
      backgroundColor: "#fbfcff",
      color: "#18212f",
      fontSize: "13px",
    },
    ".cm-scroller": {
      fontFamily:
        '"JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
      lineHeight: "1.65",
    },
    ".cm-content": {
      padding: "18px 0 56px",
      caretColor: "#2563eb",
    },
    ".cm-line": {
      padding: "0 18px 0 10px",
    },
    ".cm-gutters": {
      minWidth: "48px",
      borderRight: "1px solid #e7eaf0",
      backgroundColor: "#fbfcff",
      color: "#9aa4b2",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(37, 99, 235, 0.045)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "rgba(37, 99, 235, 0.06)",
      color: "#475569",
    },
    ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection": {
      backgroundColor: "#dbeafe !important",
    },
    ".cm-cursor": {
      borderLeftColor: "#2563eb",
    },
    "&.cm-focused": {
      outline: "none",
    },
    ".cm-tooltip": {
      overflow: "hidden",
      border: "1px solid #dfe4ec",
      borderRadius: "9px",
      backgroundColor: "#ffffff",
      boxShadow: "0 16px 38px rgba(15, 23, 42, 0.14)",
    },
    ".cm-panels": {
      backgroundColor: "#f8fafc",
    },
  },
  { dark: false },
);

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function CodeEditor({ value, onChange, onSubmit }: CodeEditorProps) {
  const submitRef = useRef(onSubmit);

  useEffect(() => {
    submitRef.current = onSubmit;
  }, [onSubmit]);

  const extensions = useMemo(
    () => [
      python(),
      indentUnit.of("    "),
      EditorView.lineWrapping,
      keymap.of([
        {
          key: "Mod-Enter",
          run: () => {
            submitRef.current();
            return true;
          },
        },
        indentWithTab,
      ]),
    ],
    [],
  );

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      theme={editorTheme}
      height="100%"
      className="code-editor"
      basicSetup={{
        lineNumbers: true,
        foldGutter: true,
        highlightActiveLine: true,
        bracketMatching: true,
        closeBrackets: true,
        autocompletion: true,
        indentOnInput: true,
      }}
      aria-label="Python code editor"
    />
  );
}
