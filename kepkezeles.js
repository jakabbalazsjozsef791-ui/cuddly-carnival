import { readFile, unlink, rename } from 'node:fs/promises'

export async function kepEllenorzes(file) {
        const adat = await readFile(file.path)
        // A fájl tartalmát is vizsgáljuk, nem csak a kliens által küldött MIME-t.
        const jpg = adat.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
        const png = adat.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
        const webp = adat.toString('ascii', 0, 4) === 'RIFF' && adat.toString('ascii', 8, 12) === 'WEBP'
        if ((!jpg && !png && !webp)) {
            await unlink(file.path)
            return null
        }
        // A kiterjesztés alapján az express.static megfelelő kép MIME-t küld.
        const fajl = file.filename + (jpg ? '.jpg' : png ? '.png' : '.webp')
        await rename(file.path, 'uploads/' + fajl)
        file.path = 'uploads/' + fajl
        return fajl
}
