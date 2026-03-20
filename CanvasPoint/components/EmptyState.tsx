interface EmptyStateProps {
  onLoadDemo: () => void;
}

export function EmptyState({ onLoadDemo }: EmptyStateProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-5 text-center px-16">
      <div className="w-16 h-16 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-center">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="1.5">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4M7 7h.01M11 7h6M7 11h.01M11 11h4" />
        </svg>
      </div>
      <div>
        <h2 className="text-base font-bold text-gray-400 mb-1.5">No Toolpath Loaded</h2>
        <p className="text-xs text-gray-600 leading-relaxed">
          Paste G-code in the editor or upload a file,<br />
          then click <span className="text-cyan-500">PARSE &amp; VISUALIZE</span>
        </p>
      </div>
      <button
        onClick={onLoadDemo}
        className="px-4 py-1.5 rounded border border-gray-700 text-xs text-gray-400 hover:border-cyan-700 hover:text-cyan-400 transition-colors"
      >
        Load Demo G-code
      </button>
    </div>
  );
}