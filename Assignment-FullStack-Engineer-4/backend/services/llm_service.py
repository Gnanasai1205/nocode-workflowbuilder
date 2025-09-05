import openai
from typing import List, Optional
import os

class LLMService:
    def __init__(self):
        self.client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        
    async def generate_response(
        self, 
        query: str, 
        context: Optional[List[str]] = None,
        custom_prompt: Optional[str] = None,
        model: str = "gpt-3.5-turbo"
    ) -> str:
        """Generate LLM response with optional context and custom prompt"""
        
        # Build the system prompt
        system_prompt = custom_prompt or "You are a helpful AI assistant."
        
        # Build the user message with context if available
        user_message = query
        if context:
            context_text = "\n\n".join(context)
            user_message = f"Context:\n{context_text}\n\nQuestion: {query}"
        
        try:
            response = self.client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message}
                ],
                max_tokens=1000,
                temperature=0.7
            )
            
            return response.choices[0].message.content or "No response generated"
            
        except Exception as e:
            print(f"Error generating LLM response: {e}")
            raise Exception(f"Failed to generate response: {str(e)}")