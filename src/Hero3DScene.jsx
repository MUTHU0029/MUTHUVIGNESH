import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function Hero3DScene() {
  const hostRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.outputEncoding = THREE.sRGBEncoding
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    host.prepend(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    camera.position.set(0, 6, 16)
    const makeGlowTexture = (innerColor, outerColor, innerRadius) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 256
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Unable to create the 3D scene glow texture.')
      const gradient = context.createRadialGradient(128, 128, innerRadius, 128, 128, 128)
      gradient.addColorStop(0, innerColor)
      gradient.addColorStop(1, outerColor)
      context.fillStyle = gradient
      context.fillRect(0, 0, 256, 256)
      return new THREE.CanvasTexture(canvas)
    }
    const standardMaterial = (options) => new THREE.MeshStandardMaterial(options)

    const environmentScene = new THREE.Scene()
    environmentScene.background = new THREE.Color(0x8fa6bf)
    const addEnvironmentPanel = (width, height, depth, x, y, z, color, intensity) => {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) })
      )
      panel.position.set(x, y, z)
      environmentScene.add(panel)
    }
    addEnvironmentPanel(10, .2, 6, -4, 8, 3, 0xffffff, 4)
    addEnvironmentPanel(.2, 6, 8, 9, 2, 0, 0xbcd8ff, 3)
    addEnvironmentPanel(8, .2, 6, 3, -6, 0, 0xffffff, 1.2)
    addEnvironmentPanel(6, 4, .2, 0, 1, -9, 0xffffff, 2)
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    scene.environment = pmremGenerator.fromScene(environmentScene, .03).texture
    pmremGenerator.dispose()

    scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d6e6, .5))
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5)
    keyLight.position.set(-5, 9, 5)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(2048, 2048)
    Object.assign(keyLight.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 })
    keyLight.shadow.bias = -.0004
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight(0x7fb2ff, .9)
    rimLight.position.set(6, 3, -5)
    scene.add(rimLight)

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.ShadowMaterial({ opacity: .16 })
    )
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = -3.2
    shadowPlane.receiveShadow = true
    scene.add(shadowPlane)

    const rig = new THREE.Group()
    scene.add(rig)
    const silver = standardMaterial({ color: 0xcfd6df, metalness: 1, roughness: .26, envMapIntensity: 1.3 })
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, .12, 6.4),
      standardMaterial({ color: 0xe9f0f8, roughness: .6, metalness: .05 })
    )
    board.position.y = -.2
    board.receiveShadow = true
    board.castShadow = true
    rig.add(board)

    const ambientOcclusion = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.8),
      new THREE.MeshBasicMaterial({
        map: makeGlowTexture('rgba(10,25,50,.2)', 'rgba(10,25,50,0)', 20),
        transparent: true,
        depthWrite: false
      })
    )
    ambientOcclusion.rotation.x = -Math.PI / 2
    ambientOcclusion.position.y = -.138
    rig.add(ambientOcclusion)

    const roundedSquare = (size, radius) => {
      const shape = new THREE.Shape()
      const x = -size / 2
      const y = -size / 2
      shape.moveTo(x + radius, y)
      shape.lineTo(x + size - radius, y)
      shape.quadraticCurveTo(x + size, y, x + size, y + radius)
      shape.lineTo(x + size, y + size - radius)
      shape.quadraticCurveTo(x + size, y + size, x + size - radius, y + size)
      shape.lineTo(x + radius, y + size)
      shape.quadraticCurveTo(x, y + size, x, y + size - radius)
      shape.lineTo(x, y + radius)
      shape.quadraticCurveTo(x, y, x + radius, y)
      return shape
    }

    const chipPackage = new THREE.Group()
    rig.add(chipPackage)
    const chipBody = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedSquare(2.8, .14), {
        depth: .24,
        bevelEnabled: true,
        bevelThickness: .03,
        bevelSize: .03,
        bevelSegments: 3,
        curveSegments: 8
      }),
      standardMaterial({ color: 0x255a9e, roughness: .42, metalness: .25 })
    )
    chipBody.rotation.x = -Math.PI / 2
    chipBody.position.y = -.11
    chipBody.castShadow = true
    chipBody.receiveShadow = true
    chipPackage.add(chipBody)

    const chipLid = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedSquare(1.9, .1), {
        depth: .05,
        bevelEnabled: true,
        bevelThickness: .015,
        bevelSize: .015,
        bevelSegments: 2
      }),
      silver
    )
    chipLid.rotation.x = -Math.PI / 2
    chipLid.position.y = .175
    chipLid.castShadow = true
    chipLid.receiveShadow = true
    chipPackage.add(chipLid)

    const labelCanvas = document.createElement('canvas')
    labelCanvas.width = labelCanvas.height = 512
    const labelContext = labelCanvas.getContext('2d')
    if (!labelContext) throw new Error('Unable to create the microcontroller label.')
    labelContext.strokeStyle = 'rgba(28,70,135,.75)'
    labelContext.lineWidth = 4
    labelContext.strokeRect(60, 60, 392, 392)
    labelContext.lineWidth = 2
    labelContext.strokeRect(84, 84, 344, 344)
    labelContext.fillStyle = 'rgba(24,60,120,.9)'
    labelContext.beginPath()
    labelContext.arc(100, 100, 10, 0, 6.3)
    labelContext.fill()
    const labelTexture = new THREE.CanvasTexture(labelCanvas)
    labelTexture.encoding = THREE.sRGBEncoding
    labelTexture.anisotropy = 8
    const chipLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 1.7),
      standardMaterial({
        map: labelTexture,
        transparent: true,
        metalness: .5,
        roughness: .45,
        polygonOffset: true,
        polygonOffsetFactor: -2
      })
    )
    chipLabel.rotation.x = -Math.PI / 2
    chipLabel.position.y = .243
    chipPackage.add(chipLabel)

    const pins = new THREE.InstancedMesh(
      new THREE.BoxGeometry(.08, .04, .42),
      silver,
      56
    )
    const pads = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(.055, .055, .02, 14),
      silver,
      56
    )
    const dummy = new THREE.Object3D()
    const linePositions = []
    const tracePaths = []
    const packageScale = 1.25
    let pinIndex = 0

    for (let side = 0; side < 4; side += 1) {
      for (let index = 0; index < 14; index += 1) {
        const offset = -1.17 + index * .18
        const dx = Math.round(Math.sin(side * Math.PI / 2))
        const dz = Math.round(Math.cos(side * Math.PI / 2))
        const px = Math.abs(dz)
        const pz = Math.abs(dx)
        dummy.rotation.y = dx ? Math.PI / 2 : 0
        dummy.position.set(dx * 1.58 + px * offset, -.1, dz * 1.58 + pz * offset)
        dummy.updateMatrix()
        pins.setMatrixAt(pinIndex, dummy.matrix)

        const sign = offset < 0 ? -1 : 1
        const firstLength = .25 + Math.random() * .5
        const bend = (Math.abs(offset) > .9 ? .6 : .25) + Math.random() * .35
        const lastLength = .3 + Math.random() * .5
        const diagonal = .7071 * bend
        let point = [
          (dx * 1.86 + px * offset) * packageScale,
          (dz * 1.86 + pz * offset) * packageScale
        ]
        const route = [point.slice()]
        point = [point[0] + dx * firstLength, point[1] + dz * firstLength]
        route.push(point.slice())
        point = [point[0] + (dx + px * sign) * diagonal, point[1] + (dz + pz * sign) * diagonal]
        route.push(point.slice())
        point = [point[0] + dx * lastLength, point[1] + dz * lastLength]
        route.push(point.slice())

        const vertices = route.map(([x, z]) => new THREE.Vector3(
          Math.max(-3.05, Math.min(3.05, x)),
          -.132,
          Math.max(-3.05, Math.min(3.05, z))
        ))
        if (pinIndex % 5 === 0) {
          const distances = [0]
          for (let vertex = 1; vertex < vertices.length; vertex += 1) {
            distances.push(distances[vertex - 1] + vertices[vertex].distanceTo(vertices[vertex - 1]))
          }
          tracePaths.push({ vertices, distances, total: distances[distances.length - 1] })
        }
        for (let vertex = 0; vertex < vertices.length - 1; vertex += 1) {
          linePositions.push(
            vertices[vertex].x, vertices[vertex].y, vertices[vertex].z,
            vertices[vertex + 1].x, vertices[vertex + 1].y, vertices[vertex + 1].z
          )
        }
        dummy.rotation.y = 0
        dummy.position.set(vertices[vertices.length - 1].x, -.12, vertices[vertices.length - 1].z)
        dummy.updateMatrix()
        pads.setMatrixAt(pinIndex, dummy.matrix)
        pinIndex += 1
      }
    }
    pins.castShadow = true
    chipPackage.add(pins)
    rig.add(pads)
    chipPackage.scale.setScalar(packageScale)

    const tracesGeometry = new THREE.BufferGeometry()
    tracesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
    rig.add(new THREE.LineSegments(
      tracesGeometry,
      new THREE.LineBasicMaterial({ color: 0x4f8fd6, transparent: true, opacity: .7 })
    ))

    const signalParticles = tracePaths.map((path) => ({
      path,
      offset: Math.random() * path.total,
      speed: .32 + Math.random() * .28
    }))
    const signalDotGeometry = new THREE.SphereGeometry(.04, 12, 8)
    const signalDotMaterial = standardMaterial({
      color: 0x58a6ff,
      emissive: 0x154d8a,
      emissiveIntensity: .65,
      roughness: .25,
      metalness: .1
    })
    const signalDots = signalParticles.map(() => {
      const dot = new THREE.Mesh(signalDotGeometry, signalDotMaterial)
      dot.position.y = -.09
      rig.add(dot)
      return dot
    })

    const floaters = new THREE.Group()
    scene.add(floaters)
    const floatingItems = []
    const addFloatingItem = (group, x, y, z, phase, updateItem) => {
      group.position.set(x, y, z)
      group.traverse((object) => {
        if (object.isMesh) object.castShadow = true
      })
      floaters.add(group)
      floatingItems.push({ group, x, y, phase, updateItem })
    }

    {
      const sensor = new THREE.Group()
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(.8, .05, .55),
        standardMaterial({ color: 0x255a9e, roughness: .5, metalness: .2 })
      )
      const can = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .24, 24), silver)
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(.1, .1, .02, 20),
        standardMaterial({ color: 0x14305a, roughness: .3 })
      )
      can.position.y = .15
      cap.position.y = .27
      sensor.add(plate, can, cap)
      for (let index = 0; index < 4; index += 1) {
        const lead = new THREE.Mesh(new THREE.BoxGeometry(.04, .02, .12), silver)
        lead.position.set(-.27 + index * .18, 0, .32)
        sensor.add(lead)
      }
      sensor.scale.setScalar(1.2)
      sensor.rotation.x = .4
      addFloatingItem(sensor, -3.1, 2, 1.4, 0, (time, object) => {
        object.rotation.y = time * .4
      })
    }

    {
      const wireless = new THREE.Group()
      const signalMaterial = standardMaterial({
        color: 0x3b82f6,
        emissive: 0x2563eb,
        emissiveIntensity: .5,
        roughness: .35,
        metalness: .2
      })
      ;[.2, .34, .48].forEach((radius) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(radius, .022, 10, 40, Math.PI * .55),
          signalMaterial
        )
        arc.rotation.z = Math.PI / 2 - Math.PI * .275
        wireless.add(arc)
      })
      wireless.add(new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 16), signalMaterial))
      wireless.position.y = -.2
      const wirelessGroup = new THREE.Group()
      wirelessGroup.add(wireless)
      wirelessGroup.scale.setScalar(1.3)
      addFloatingItem(wirelessGroup, 3, 2.3, .4, 2, (time, object) => {
        object.lookAt(camera.position)
      })
    }

    {
      const robot = new THREE.Group()
      const assembly = new THREE.Group()
      const metal = standardMaterial({ color: 0xcfd6df, metalness: 1, roughness: .3 })
      assembly.add(new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .1, 28), metal))
      for (let index = 0; index < 10; index += 1) {
        const angle = index * Math.PI / 5
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .11), metal)
        tooth.position.set(Math.cos(angle) * .31, 0, Math.sin(angle) * .31)
        tooth.rotation.y = -angle
        assembly.add(tooth)
      }
      assembly.add(new THREE.Mesh(
        new THREE.CylinderGeometry(.1, .1, .12, 20),
        standardMaterial({ color: 0x255a9e, roughness: .4 })
      ))
      robot.add(assembly)
      robot.rotation.x = 1
      robot.scale.setScalar(1.3)
      addFloatingItem(robot, .5, 3.2, -1.8, 4, (time, object) => {
        object.children[0].rotation.y = time * .8
      })
    }

    const pointer = { x: 0, y: 0 }
    const targetPointer = { x: 0, y: 0 }
    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') return
      const bounds = host.getBoundingClientRect()
      targetPointer.x = ((event.clientX - bounds.left) / bounds.width - .5) * 2
      targetPointer.y = ((event.clientY - bounds.top) / bounds.height - .5) * 2
    }
    const resetPointer = () => {
      targetPointer.x = 0
      targetPointer.y = 0
    }
    host.addEventListener('pointermove', handlePointerMove)
    host.addEventListener('pointerleave', resetPointer)

    const updateScene = (time) => {
      pointer.x += (targetPointer.x - pointer.x) * .05
      pointer.y += (targetPointer.y - pointer.y) * .05
      rig.rotation.y = time * .15 + pointer.x * .25
      rig.rotation.x = .36 + pointer.y * .1
      rig.position.y = Math.sin(time * .9) * .14
      camera.position.x = pointer.x * .7
      camera.lookAt(0, 0, 0)
      floaters.position.set(pointer.x * .35, -pointer.y * .2, 0)
      floatingItems.forEach(({ group, x, y, phase, updateItem }) => {
        group.position.y = y + Math.sin(time * .8 + phase) * .14
        group.position.x = x + Math.cos(time * .5 + phase) * .06
        updateItem(time, group)
      })
      signalParticles.forEach(({ path, offset, speed }, index) => {
        const distance = (time * speed + offset) % path.total
        let segment = 0
        while (segment < path.distances.length - 2 && distance > path.distances[segment + 1]) segment += 1
        const start = path.vertices[segment]
        const end = path.vertices[segment + 1]
        const fraction = (distance - path.distances[segment]) /
          (path.distances[segment + 1] - path.distances[segment] || 1)
        signalDots[index].position.set(
          start.x + (end.x - start.x) * fraction,
          -.09,
          start.z + (end.z - start.z) * fraction
        )
      })
    }

    const resize = () => {
      const width = host.clientWidth || 600
      const height = host.clientHeight || 600
      renderer.setSize(width, height)
      camera.aspect = width / height
      camera.zoom = Math.min(1, width / height * 1.1)
      camera.updateProjectionMatrix()
      updateScene(0)
      renderer.render(scene, camera)
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    resize()

    let isVisible = true
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
    })
    intersectionObserver.observe(host)

    let animationFrame = 0
    if (!reducedMotion) {
      const clock = new THREE.Clock()
      const renderFrame = () => {
        animationFrame = window.requestAnimationFrame(renderFrame)
        if (!isVisible || document.hidden) return
        updateScene(clock.getElapsedTime())
        renderer.render(scene, camera)
      }
      animationFrame = window.requestAnimationFrame(renderFrame)
    }

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      host.removeEventListener('pointermove', handlePointerMove)
      host.removeEventListener('pointerleave', resetPointer)

      const geometries = new Set()
      const materials = new Set()
      const textures = new Set()
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry)
        if (object.material) {
          const objectMaterials = Array.isArray(object.material) ? object.material : [object.material]
          objectMaterials.forEach((material) => {
            materials.add(material)
            Object.values(material).forEach((value) => {
              if (value && value.isTexture) textures.add(value)
            })
          })
        }
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      textures.forEach((texture) => texture.dispose())
      if (scene.environment) scene.environment.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div className="hero-visual">
      <div className="hero-3d-canvas" ref={hostRef} aria-hidden="true" />
      <div className="hero-visual-caption"><span className="status-dot" /> Open to Embedded Systems Opportunities</div>
    </div>
  )
}

export default Hero3DScene
