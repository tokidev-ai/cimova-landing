describe('main entry', () => {
  it('commits the first render synchronously, so a reload can restore its scroll position at `load`', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    await import('./main');
    // No act()/waitFor: the page must already have its content (and height) when the module finishes.
    expect(document.querySelector('#root main')).not.toBeNull();
    expect(document.querySelector('#root footer')).not.toBeNull();
  });
});
