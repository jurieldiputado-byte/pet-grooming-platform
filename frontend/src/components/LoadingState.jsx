function LoadingState({ message = 'Loading...', fullHeight = false }) {
  return (
    <div
      className="pc-loading"
      style={fullHeight ? { minHeight: '60vh' } : undefined}
    >
      <div className="pc-spinner" aria-hidden="true" />
      <p style={{ margin: 0, fontSize: '14px', fontWeight: 500 }}>{message}</p>
    </div>
  )
}

export default LoadingState
