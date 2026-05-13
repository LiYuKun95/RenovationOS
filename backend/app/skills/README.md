# AI Skills System

This directory is reserved for future AI skill integrations.

## Planned AI Skills

1. **Smart Checklist Generator**
   - Analyze project type and stage
   - Suggest tools and materials based on historical data
   - Learn from user corrections

2. **Issue Predictor**
   - Identify potential issues before they occur
   - Suggest preventive measures
   - Based on project patterns

3. **Voice Assistant**
   - Hands-free task creation
   - Voice-to-text for notes
   - Voice commands for navigation

4. **Photo Analyzer**
   - Detect issues from photos
   - Suggest improvements
   - Track progress visually

## Integration Points

The AI skill system is designed to be modular:

```python
# Example future integration
from app.skills import SkillRegistry

skill_registry = SkillRegistry()
skill_registry.register("checklist_generator", ChecklistGeneratorSkill)
skill_registry.register("issue_predictor", IssuePredictorSkill)
```

## Local AI Support

Future versions will support:
- Ollama integration for local LLM
- Whisper for speech recognition
- Local vision models for photo analysis
