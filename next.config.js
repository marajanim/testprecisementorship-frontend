const path = require('path')

// Node 21+ has a global `navigator`, which makes the video player (plyr) think it
// is in a browser while pages are rendered on the server. Turn it off here and in
// the worker processes `next build` starts.
if (Number(process.versions.node.split('.')[0]) >= 21) {
  const flag = '--no-experimental-global-navigator'
  const options = process.env.NODE_OPTIONS || ''
  if (!options.includes(flag)) process.env.NODE_OPTIONS = `${options} ${flag}`.trim()
  delete globalThis.navigator
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Used in the links the site copies for sharing.
  env: { NEXT_PUBLIC_Frontend_URI: 'http://localhost:3000' },
  sassOptions: {
    includePaths: [path.join(__dirname, 'styles')],
  },
  async redirects() {
    return [
      {
        source: '/admin',
        destination: '/admin-authentication',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
