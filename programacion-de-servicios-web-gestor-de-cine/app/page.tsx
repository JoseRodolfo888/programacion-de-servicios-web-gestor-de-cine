"use client"

import React from 'react';

export default function CineMagicApp() {
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <iframe
        src="/static/index.html"
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
        }}
        title="CineMagic Premium"
      />
    </div>
  );
}