const FLOWISE_API_HOST = "https://cloud.flowiseai.com";

const FLOW_IDS = {
  depression: "43448682-0df4-4e2c-8960-76e19d163863",
  anxiety: "66526961-171b-4df7-9ef9-c7c80d13b654",
  tlp: "76469f9b-a2a7-4668-9dd4-4ddcfcc746f6",
};

interface FlowiseChatRequest {
  sessionId: string;
  mode: 'training' | 'blind';
  difficulty: 'low' | 'medium' | 'high';
  resistance: 'low' | 'medium' | 'high';
  actualDisorder: 'depression' | 'anxiety' | 'tlp';
  studentMessage: string;
}

interface FlowiseChatResponse {
  text: string;
}

/**
 * Sends a message to Flowise Cloud. It selects the correct flow ID based on the disorder,
 * and calls the prediction endpoint, passing the sessionId for conversational memory.
 */
export async function sendMessageToFlowise(payload: FlowiseChatRequest): Promise<FlowiseChatResponse> {
  const flowId = FLOW_IDS[payload.actualDisorder];
  if (!flowId) {
    throw new Error(`Flow ID not configured for disorder: ${payload.actualDisorder}`);
  }

  const apiUrl = `${FLOWISE_API_HOST}/api/v1/prediction/${flowId}`;
  console.log(`[FLOWISE CLIENT] Sending query to Flowise Cloud Flow ${flowId} for disorder "${payload.actualDisorder}"`);

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question: payload.studentMessage,
      overrideConfig: {
        sessionId: payload.sessionId
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[FLOWISE CLIENT] Flowise Cloud prediction failed with status ${response.status}: ${errorText}`);
    throw new Error(`Error en el servicio del paciente virtual (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const text = data.text || data.output || (typeof data === 'string' ? data : JSON.stringify(data));
  return { text };
}
