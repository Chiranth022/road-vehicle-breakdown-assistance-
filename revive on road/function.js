function convertNFA() {
      const resultBox = document.getElementById('result');
      document.getElementById('subset-steps').style.display = 'none';
      document.getElementById('show-steps-btn').style.display = 'none';
      try {
        const nfa = parseNFA();
        
        // Complete subset construction
        const dfaStates = [];
        const dfaTransitions = {};
        const dfaAccept = [];
        const stateSetLabels = {};
        
        // Step 1: Generate ALL possible subsets
        const allSubsets = generateAllSubsets(nfa.states);
        let subsetSteps = [];
        subsetSteps.push(`<b>Step 1: Generate all possible subsets of NFA states</b>`);
        subsetSteps.push(`All subsets: ${allSubsets.map(s => '{' + s.join(',') + '}').join(', ')}`);
        
        // Step 2: Compute transitions for ALL subsets
        subsetSteps.push(`<b>Step 2: Compute transitions for ALL subsets</b>`);
        const allTransitions = {};
        
        for (const subset of allSubsets) {
          const subsetKey = subset.sort().join(',');
          const subsetLabel = '{' + subset.join(',') + '}';
          allTransitions[subsetLabel] = {};
          
          let stepLines = [];
          for (const symbol of nfa.alphabet) {
            // Compute next subset for this symbol
            let nextSet = [];
            for (const state of subset) {
              if (nfa.transitions[state] && nfa.transitions[state][symbol]) {
                nextSet = nextSet.concat(nfa.transitions[state][symbol]);
              }
            }
            nextSet = Array.from(new Set(nextSet));
            if (nextSet.length > 0) {
              const nextLabel = '{' + nextSet.join(',') + '}';
              allTransitions[subsetLabel][symbol] = nextLabel;
              stepLines.push(`<code>${subsetLabel}</code> -- <b>${symbol}</b> --> <code>${nextLabel}</code>`);
            }
          }
          if (stepLines.length > 0) {
            subsetSteps.push(`<b>Transitions from <code>${subsetLabel}</code>:</b><br>${stepLines.join('<br>')}`);
          }
        }
      }
    }