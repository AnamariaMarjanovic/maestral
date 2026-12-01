/** Markdown files are imported as text (see the "loader" option in angular.json). */
declare module '*.md' {
  const content: string;
  export default content;
}
