import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { getAllGames } from '../../../games/registry';

export async function GET() {
  try {
    const games = getAllGames();
    const gamesData: Array<{
      name: string;
      displayName: string;
      componentSource?: string;
      markdownSource?: string;
      typesSource?: string;
    }> = [];

    for (const game of games) {
      const gameData: {
        name: string;
        displayName: string;
        componentSource?: string;
        markdownSource?: string;
        typesSource?: string;
      } = {
        name: game.name,
        displayName: game.displayName,
      };

      // Read component file
      try {
        const componentPath = join(process.cwd(), 'app', 'games', game.name, `${game.name}-func.tsx`);
        gameData.componentSource = await readFile(componentPath, 'utf-8');
      } catch (error) {
        console.warn(`Could not read component for ${game.name}:`, error);
      }

      // Read markdown utilities file
      try {
        const mdPath = join(process.cwd(), 'app', 'games', game.name, `${game.name}-md.ts`);
        gameData.markdownSource = await readFile(mdPath, 'utf-8');
      } catch (error) {
        console.warn(`Could not read markdown file for ${game.name}:`, error);
      }

      // Read types file
      try {
        const typesPath = join(process.cwd(), 'app', 'games', game.name, `${game.name}-types.ts`);
        gameData.typesSource = await readFile(typesPath, 'utf-8');
      } catch (error) {
        console.warn(`Could not read types file for ${game.name}:`, error);
      }

      gamesData.push(gameData);
    }

    return NextResponse.json({
      version: '1.0',
      exportedAt: new Date().toISOString(),
      games: gamesData,
    });
  } catch (error) {
    console.error('Error exporting games:', error);
    return NextResponse.json(
      { error: 'Failed to export games' },
      { status: 500 }
    );
  }
}

