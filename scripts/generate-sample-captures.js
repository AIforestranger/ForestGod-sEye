import fs from 'fs/promises'
import path from 'path'

const outputBase = path.join(process.cwd(), 'public', 'captures')
const cameras = ['CAM-001', 'CAM-002', 'CAM-003', 'CAM-004', 'CAM-005', 'CAM-006', 'CAM-007', 'CAM-008', 'CAM-009', 'CAM-010', 'CAM-011', 'CAM-012']
const categories = ['human', 'animal', 'bird', 'reptile', 'unknown', 'weapon']
const severities = ['critical', 'non-critical']

// 1x1 transparent PNG
const samplePngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAAWgmWQ0AAAAASUVORK5CYII='

async function main() {
  for (const camera of cameras) {
    for (const category of categories) {
      for (const severity of severities) {
        const folderPath = path.join(outputBase, camera, category, severity)
        await fs.mkdir(folderPath, { recursive: true })

        // Create .gitkeep to keep folder in git
        const gitkeepPath = path.join(folderPath, '.gitkeep')
        await fs.writeFile(gitkeepPath, '# This file keeps the captures folder in git\n')

        // Create sample image
        const sampleFile = path.join(folderPath, 'sample.png')
        await fs.writeFile(sampleFile, Buffer.from(samplePngBase64, 'base64'))

        console.log('Created:', folderPath)
      }
    }
  }

  console.log('All capture folders created successfully!')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
