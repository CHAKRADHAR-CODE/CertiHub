process.env.GROQ_API_KEY = 'test_groq_key';
process.env.OPENROUTER_API_KEY = 'test_or_key';

const { analyzeTextWithAI } = require('../utils/aiService');
const axios = require('axios');

jest.mock('axios');

describe('AI Service Logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('analyzeTextWithAI should correctly parse AI JSON response', async () => {
    const mockResponse = {
      data: {
        choices: [
          {
            message: {
              content: JSON.stringify({
                candidateName: "John Doe",
                certificateTitle: "React Specialist",
                organization: "CertiHub",
                skills: ["React", "JavaScript"]
              })
            }
          }
        ]
      }
    };

    axios.post.mockResolvedValue(mockResponse);

    const result = await analyzeTextWithAI("Some raw certificate text");
    
    expect(result.candidateName).toBe("John Doe");
    expect(result.certificateTitle).toBe("React Specialist");
    expect(result.skills).toContain("React");
  });

});
