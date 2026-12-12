import Anthropic from '@anthropic-ai/sdk';

// Generate a study plan using Claude
export const generateStudyPlan = async ({
    courses,
    deadlines,
    studyHoursPerDay = 3,
    additionalNotes = ''
}) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
        throw new Error('Anthropic API key is missing.');
    }

    const client = new Anthropic({
        apiKey: apiKey
    });

    const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

    const today = new Date().toISOString().split('T')[0];

    const prompt = `
You are an intelligent academic study planner.

Create a realistic and personalised 7-day study plan for a student.

Today's date is ${today}.
The student's timezone is Africa/Lagos.
The student can study approximately ${studyHoursPerDay} hours per day.

COURSES:
${JSON.stringify(courses, null, 2)}

UPCOMING DEADLINES:
${JSON.stringify(deadlines, null, 2)}

ADDITIONAL STUDENT PREFERENCES:
${additionalNotes || 'No additional preferences provided.'}

INSTRUCTIONS:
1. Prioritise courses with the nearest upcoming deadlines.
2. Distribute study sessions realistically across seven days.
3. Include short breaks between study sessions.
4. Include revision and practice sessions.
5. Avoid scheduling unrealistic amounts of study.
6. Do not invent courses or deadlines.
7. Clearly identify important upcoming deadlines.
8. Use clear headings and a readable daily timetable.
9. Include a short summary with recommendations.

Return the study plan in well-formatted Markdown.
`;

    const response = await client.messages.create({
        model: model,
        max_tokens: 2000,
        messages: [
            {
                role: 'user',
                content: prompt
            }
        ]
    });

    const plan = response.content
        .filter(block => block.type === 'text')
        .map(block => block.text)
        .join('\n')
        .trim();

    if (!plan) {
        throw new Error('Claude returned an empty study plan.');
    }

    console.log('AI study plan generated successfully!');

    return plan;
};