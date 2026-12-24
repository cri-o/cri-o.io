// Render Mermaid fences after Jekyll has converted Markdown to HTML.
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11.12.2/dist/mermaid.esm.min.mjs';

mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'strict',
  theme: 'default',
  flowchart: { useMaxWidth: false }
});

const blocks = document.querySelectorAll('pre > code.language-mermaid, .language-mermaid pre > code');
for (const [index, code] of Array.from(blocks).entries()) {
  try {
    const { svg } = await mermaid.render(`mermaid-diagram-${index}`, code.textContent);
    const diagram = document.createElement('div');
    diagram.className = 'mermaid-diagram';
    diagram.tabIndex = 0;
    diagram.setAttribute('role', 'region');
    diagram.setAttribute('aria-label', 'Architecture diagram; scroll horizontally to explore');
    diagram.innerHTML = svg;
    const wrapper = code.closest('.highlighter-rouge') || code.parentElement;
    wrapper.replaceWith(diagram);
  } catch (error) {
    // Keep the source visible if a diagram cannot be rendered.
    console.error('Unable to render Mermaid diagram', error);
  }
}
