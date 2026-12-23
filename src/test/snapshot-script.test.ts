import { afterEach, describe, expect, it } from 'vitest'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import sharp from 'sharp'
import { assertDemoReachable, safeRemove, validateCapturedImage } from '../../scripts/snapshot-templates'

const servers: Server[] = []

function serve(status: number, closeImmediately = false): Promise<string> {
  return new Promise((resolve) => {
    const server = createServer((_req, res) => {
      res.statusCode = status
      if (closeImmediately) {
        res.socket?.destroy()
        return
      }
      res.end('ok')
    })
    servers.push(server)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as AddressInfo
      resolve(`http://127.0.0.1:${port}/`)
    })
  })
}

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map((server) => new Promise<void>((resolve) => server.close(() => resolve()))),
  )
})

describe('snapshot script guards', () => {
  it('rejects a blank captured image', async () => {
    const blank = await sharp({
      create: { width: 1440, height: 900, channels: 3, background: '#ffffff' },
    })
      .png()
      .toBuffer()
    await expect(validateCapturedImage(blank)).rejects.toThrow(/blank/i)
  })

  it('accepts a captured image with real content', async () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900">
      <rect width="1440" height="900" fill="#f5f5f5" />
      <rect x="80" y="80" width="600" height="240" fill="#111" />
      <rect x="720" y="120" width="600" height="600" fill="#e85a2d" />
    </svg>`
    const png = await sharp(Buffer.from(svg)).png().toBuffer()
    await expect(validateCapturedImage(png)).resolves.toBeUndefined()
  })

  it('rejects a demo URL that returns an error status', async () => {
    const url = await serve(404)
    await expect(assertDemoReachable(url)).rejects.toThrow(/404/)
  })

  it('rejects a demo URL that cannot be reached', async () => {
    const url = await serve(200, true)
    await expect(assertDemoReachable(url)).rejects.toThrow(/unreachable/i)
  })

  it('accepts a demo URL that responds successfully', async () => {
    const url = await serve(200)
    await expect(assertDemoReachable(url)).resolves.toBeUndefined()
  })

  it('swallows cleanup failures so one locked directory cannot abort the run', () => {
    const throwingRemove = (() => {
      throw new Error('EBUSY')
    }) as unknown as typeof import('node:fs').rmSync
    expect(() => safeRemove('ignored', throwingRemove)).not.toThrow()
  })
})
