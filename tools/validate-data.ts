import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

// Using console.error for errors so they appear in stderr

function validate() {
  let hasErrors = false;
  
  const reportError = (msg: string) => {
    console.error(`❌ ERROR: ${msg}`);
    hasErrors = true;
  };

  const reportSuccess = (msg: string) => {
    console.log(`✅ ${msg}`);
  };

  try {
    const campusPath = resolve(process.cwd(), 'data/campus.json');
    if (!existsSync(campusPath)) {
      reportError('campus.json not found');
      return process.exit(1);
    }

    const campus = JSON.parse(readFileSync(campusPath, 'utf-8'));
    if (!campus.origin || typeof campus.origin.lat !== 'number') {
      reportError('campus.origin must contain lat and lng');
    }
    
    if (!Array.isArray(campus.buildings)) {
      reportError('campus.buildings must be an array');
    } else {
      const ids = new Set<string>();
      for (const b of campus.buildings) {
        if (!b.id) reportError('Building missing id');
        if (ids.has(b.id)) reportError(`Duplicate building id: ${b.id}`);
        ids.add(b.id);
        
        if (!b.footprint || b.footprint.length < 3) {
          reportError(`Building ${b.id} must have a footprint with at least 3 points`);
        }
      }
      reportSuccess(`Validated ${campus.buildings.length} buildings in campus.json`);
    }

    const peoplePath = resolve(process.cwd(), 'data/people.json');
    if (existsSync(peoplePath)) {
      const people = JSON.parse(readFileSync(peoplePath, 'utf-8'));
      if (!Array.isArray(people)) {
        reportError('people.json must contain an array');
      } else {
        reportSuccess(`Validated ${people.length} people`);
      }
    }

    const graphPath = resolve(process.cwd(), 'data/graph.json');
    if (existsSync(graphPath)) {
      const graph = JSON.parse(readFileSync(graphPath, 'utf-8'));
      if (!Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) {
        reportError('graph.json must contain nodes and edges arrays');
      } else {
        reportSuccess(`Validated ${graph.nodes.length} nodes and ${graph.edges.length} edges`);
      }
    }

    if (hasErrors) {
      console.error('\nValidation failed with errors.');
      process.exit(1);
    } else {
      console.log('\nData validation successful! 🎉');
    }

  } catch (err: any) {
    console.error(`\nValidation crashed: ${err.message}`);
    process.exit(1);
  }
}

validate();
