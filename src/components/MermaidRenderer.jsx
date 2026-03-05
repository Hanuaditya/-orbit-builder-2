import React, { useEffect, useState } from 'react';
import mermaid from 'mermaid';
import { motion } from 'framer-motion';

const MermaidRenderer = ({ chart }) => {
  const [svgContent, setSvgContent] = useState('');

  useEffect(() => {
    // 1. Initialize settings
    mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'loose',
    });

    // 2. Asynchronously render the SVG
    const renderChart = async () => {
      if (chart) {
        try {
          // We generate a unique ID for every chart render to prevent conflicts
          const uniqueId = `mermaid-svg-${Math.random().toString(36).substring(2, 9)}`;
          const { svg } = await mermaid.render(uniqueId, chart);
          setSvgContent(svg);
        } catch (error) {
          console.error("Mermaid failed to render:", error);
          setSvgContent('<p class="text-red-400 text-xs">Failed to render AI diagram.</p>');
        }
      }
    };

    renderChart();
  }, [chart]);

  if (!chart) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex justify-center overflow-x-auto p-4 bg-slate-900 rounded-lg border border-slate-700 shadow-inner"
    >
      {/* 3. Safely inject the fully generated SVG image */}
      <div dangerouslySetInnerHTML={{ __html: svgContent }} />
    </motion.div>
  );
};

export default MermaidRenderer;