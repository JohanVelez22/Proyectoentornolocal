/**
 * Descripción corta (≤140 caracteres) de cada FAMILIA del catálogo de Ollama, escrita a mano en
 * español e inglés. El catálogo incluido (`catalogoOllamaDatos.ts`) trae la descripción en inglés
 * tal como sale de ollama.com: esa se conserva como «Descripción original» y esta tabla es lo que
 * se muestra en el idioma de la interfaz. Texto neutro: qué es, de quién y para qué sirve; sin
 * comparativas ni promesas. Los nombres de los modelos y de las empresas son marcas y no se traducen.
 * Una prueba comprueba que cada familia del catálogo tiene su par y que ninguno pasa de 140.
 */
export type ParDescripcion = readonly [es: string, en: string];

export const DESCRIPCIONES_FAMILIA: Readonly<Record<string, ParDescripcion>> = {
  'llama3.1': [
    'Modelo de Meta para conversar en 8B, 70B y 405B parámetros, con uso de herramientas.',
    'Meta model for chat in 8B, 70B and 405B parameter sizes, with tool use.',
  ],
  'nomic-embed-text': [
    'Modelo de embeddings abierto con ventana de contexto amplia, para búsqueda semántica.',
    'Open embedding model with a large context window, for semantic search.',
  ],
  'deepseek-r1': [
    'Familia abierta de modelos de razonamiento de DeepSeek, de 1.5B a 671B parámetros.',
    "DeepSeek's open family of reasoning models, from 1.5B to 671B parameters.",
  ],
  'llama3.2': [
    'Modelos pequeños de Meta (1B y 3B) para conversar en equipos modestos.',
    'Small Meta models (1B and 3B) for chat on modest hardware.',
  ],
  'qwen2.5': [
    'Modelos de Alibaba entrenados con hasta 18 billones de tokens, multilingües y con contexto largo.',
    "Alibaba's models trained on up to 18 trillion tokens, multilingual with long context.",
  ],
  qwen3: [
    'Generación de modelos de Alibaba con variantes densas y de mezcla de expertos (MoE).',
    "Alibaba's model generation with dense and mixture-of-experts (MoE) variants.",
  ],
  gemma3: [
    'Modelo de Google que ve imágenes y está pensado para funcionar en una sola GPU.',
    'Google model that understands images, designed to run on a single GPU.',
  ],
  gemma2: [
    'Modelo eficiente de Google en tres tamaños: 2B, 9B y 27B.',
    'Efficient Google model in three sizes: 2B, 9B and 27B.',
  ],
  mistral: [
    'Modelo de 7B de Mistral AI (versión 0.3) para conversar, con uso de herramientas.',
    'Mistral AI 7B model (version 0.3) for chat, with tool use.',
  ],
  'qwen3.5': [
    'Familia abierta y multimodal de Alibaba: entiende imágenes, usa herramientas y razona.',
    "Alibaba's open multimodal family: understands images, uses tools and reasons.",
  ],
  llama3: [
    'Llama 3 de Meta, modelo abierto generalista en 8B y 70B parámetros.',
    "Meta's Llama 3, a general-purpose open model in 8B and 70B parameters.",
  ],
  'qwen2.5-coder': [
    'Modelos de Alibaba especializados en programar: generar, razonar sobre y corregir código.',
    "Alibaba's coding models: generate, reason about and fix code.",
  ],
  phi3: [
    'Modelos ligeros de Microsoft: Mini (3B) y Medium (14B).',
    'Lightweight Microsoft models: Mini (3B) and Medium (14B).',
  ],
  'mxbai-embed-large': [
    'Modelo de embeddings grande de mixedbread.ai para búsqueda semántica.',
    'Large embedding model from mixedbread.ai for semantic search.',
  ],
  'gpt-oss': [
    'Modelos de pesos abiertos de OpenAI para razonar, agentes y tareas de desarrollo.',
    "OpenAI's open-weight models for reasoning, agents and developer tasks.",
  ],
  llava: [
    'Modelo multimodal que une un codificador de visión con Vicuna para entender imágenes y texto.',
    'Multimodal model joining a vision encoder with Vicuna to understand images and text.',
  ],
  'qwen3-coder': [
    'Modelos de Alibaba para programar y tareas con agentes, con contexto largo.',
    "Alibaba's long-context models for coding and agentic tasks.",
  ],
  'glm-ocr': [
    'Modelo multimodal de OCR para entender documentos complejos, basado en GLM-V.',
    'Multimodal OCR model for complex document understanding, built on GLM-V.',
  ],
  'bge-m3': [
    'Modelo de embeddings de BAAI: multifunción, multilingüe y con varias granularidades.',
    'BAAI embedding model: multi-function, multilingual and multi-granularity.',
  ],
  codellama: [
    'Modelo de Meta para generar y comentar código a partir de texto.',
    "Meta's model for generating and discussing code from text prompts.",
  ],
  gemma: [
    'Primera familia de modelos ligeros y abiertos de Google DeepMind (versión 1.1).',
    "Google DeepMind's first lightweight open model family (version 1.1).",
  ],
  qwen: [
    'Qwen 1.5, serie de modelos de lenguaje de Alibaba Cloud de 0.5B a 110B parámetros.',
    "Qwen 1.5, Alibaba Cloud's language model series from 0.5B to 110B parameters.",
  ],
  'qwen3.8': [
    'Modelo de Alibaba orientado a programar, trabajo profesional, investigación y agentes.',
    'Alibaba model aimed at coding, professional work, research and agents.',
  ],
  'qwen3.6': [
    'Modelo de Alibaba con mejoras en programación con agentes y en razonamiento.',
    'Alibaba model with upgrades in agentic coding and reasoning.',
  ],
  phi4: [
    'Phi-4, modelo abierto de 14B parámetros de Microsoft.',
    "Phi-4, Microsoft's open 14B-parameter model.",
  ],
  llama2: [
    'Llama 2 de Meta: modelos de lenguaje base de 7B a 70B parámetros.',
    "Meta's Llama 2: foundation language models from 7B to 70B parameters.",
  ],
  'qwen3-vl': [
    'Modelo de visión y lenguaje de la familia Qwen: entiende imágenes y usa herramientas.',
    "Qwen family's vision-language model: understands images and uses tools.",
  ],
  tinyllama: [
    'Modelo compacto de 1.1B parámetros entrenado con 3 billones de tokens.',
    'Compact 1.1B-parameter model trained on 3 trillion tokens.',
  ],
  'qwen2.5vl': [
    'Modelo de visión y lenguaje de Alibaba, evolución de Qwen2-VL.',
    "Alibaba's vision-language model, the successor to Qwen2-VL.",
  ],
  qwen2: [
    'Serie de modelos de lenguaje de Alibaba, con uso de herramientas.',
    "Alibaba's language model series, with tool use.",
  ],
  'mistral-nemo': [
    'Modelo de 12B parámetros con contexto de 128k, de Mistral AI y NVIDIA.',
    '12B-parameter model with a 128k context, from Mistral AI and NVIDIA.',
  ],
  'minicpm-v': [
    'Serie de modelos multimodales para entender imágenes y texto.',
    'Series of multimodal models for vision-language understanding.',
  ],
  'llama3.2-vision': [
    'Modelos de Meta que razonan sobre imágenes, en 11B y 90B parámetros.',
    "Meta's image-reasoning models in 11B and 90B parameters.",
  ],
  'deepseek-coder': [
    'Modelo para programar de DeepSeek, entrenado con dos billones de tokens de código y texto.',
    "DeepSeek's coding model, trained on two trillion tokens of code and text.",
  ],
  'qwen3-embedding': [
    'Modelos de embeddings de texto de la serie Qwen3, en varios tamaños.',
    'Text embedding models from the Qwen3 series, in several sizes.',
  ],
  'llama3.3': [
    'Modelo de 70B de Meta con rendimiento similar al de Llama 3.1 405B, con herramientas.',
    "Meta's 70B model with performance similar to Llama 3.1 405B, with tools.",
  ],
  dolphin3: [
    'Dolphin 3.0 sobre Llama 3.1 8B: modelo de uso general ajustado para instrucciones.',
    'Dolphin 3.0 on Llama 3.1 8B: an instruction-tuned general-purpose model.',
  ],
  smollm2: [
    'Familia de modelos compactos de 135M, 360M y 1.7B parámetros, con herramientas.',
    'Family of compact models with 135M, 360M and 1.7B parameters, with tools.',
  ],
  'all-minilm': [
    'Modelos de embeddings de frases entrenados con conjuntos de datos muy grandes.',
    'Sentence-level embedding models trained on very large datasets.',
  ],
  'deepseek-v3': [
    'Modelo de mezcla de expertos de DeepSeek: 671B parámetros en total, 37B activos por token.',
    "DeepSeek's mixture-of-experts model: 671B parameters total, 37B active per token.",
  ],
  olmo2: [
    'OLMo 2: modelos totalmente abiertos de 7B y 13B parámetros, entrenados con hasta 5T tokens.',
    'OLMo 2: fully open 7B and 13B models trained on up to 5T tokens.',
  ],
  'deepseek-coder-v2': [
    'Modelo de código de DeepSeek de mezcla de expertos, de código abierto.',
    "DeepSeek's open-source mixture-of-experts code model.",
  ],
  codegemma: [
    'Modelos ligeros de Google para programar: completar código, generarlo y seguir instrucciones.',
    "Google's lightweight coding models: code completion, generation and instructions.",
  ],
  'snowflake-arctic-embed': [
    'Conjunto de modelos de embeddings de texto de Snowflake.',
    "Snowflake's suite of text embedding models.",
  ],
  'orca-mini': [
    'Modelo generalista de 3B a 70B parámetros, apto para equipos básicos.',
    'General-purpose model from 3B to 70B parameters, suited to entry-level hardware.',
  ],
  'mistral-small': [
    'Mistral Small 3: modelo de menos de 70B para conversar, con herramientas.',
    'Mistral Small 3: a sub-70B model for chat, with tool use.',
  ],
  starcoder2: [
    'Código abierto entrenado de forma transparente, en 3B, 7B y 15B parámetros.',
    'Transparently trained open code models in 3B, 7B and 15B parameters.',
  ],
  'granite3.1-moe': [
    'Modelos de mezcla de expertos de IBM (1B y 3B) de baja latencia y contexto largo.',
    "IBM's low-latency, long-context mixture-of-experts models (1B and 3B).",
  ],
  'nemotron-3-super': [
    'Modelo de mezcla de expertos de NVIDIA: 120B parámetros con solo 12B activos.',
    "NVIDIA's mixture-of-experts model: 120B parameters with only 12B active.",
  ],
  embeddinggemma: [
    'Modelo de embeddings de 300M parámetros de Google.',
    "Google's 300M-parameter embedding model.",
  ],
  translategemma: [
    'Modelos abiertos de traducción de Google basados en Gemma 3, para 55 idiomas.',
    "Google's open translation models built on Gemma 3, covering 55 languages.",
  ],
  mixtral: [
    'Modelos de mezcla de expertos de Mistral AI, de pesos abiertos: 8x7B y 8x22B.',
    "Mistral AI's open-weight mixture-of-experts models: 8x7B and 8x22B.",
  ],
  'devstral-small-2': [
    'Modelo de 24B que usa herramientas para explorar y editar código, para agentes de programación.',
    '24B model that uses tools to explore and edit codebases, for coding agents.',
  ],
  'llama2-uncensored': [
    'Llama 2 sin censura, de George Sung y Jarrad Hope.',
    'Uncensored Llama 2 by George Sung and Jarrad Hope.',
  ],
  falcon3: [
    'Modelos eficientes de menos de 10B parámetros, con buen nivel en ciencia, matemáticas y código.',
    'Efficient sub-10B models that do well in science, math and coding.',
  ],
  gemma3n: [
    'Modelos de Google pensados para funcionar con eficiencia en portátiles, tabletas y móviles.',
    "Google's models designed to run efficiently on laptops, tablets and phones.",
  ],
  'mistral-small3.2': [
    'Actualización de Mistral Small con mejor llamada a funciones y menos repeticiones.',
    'Update to Mistral Small with better function calling and fewer repetitions.',
  ],
  smollm: [
    'Familia de modelos pequeños de 135M, 360M y 1.7B parámetros.',
    'Family of small models with 135M, 360M and 1.7B parameters.',
  ],
  sqlcoder: [
    'Modelo ajustado sobre StarCoder para generar SQL.',
    'Model fine-tuned on StarCoder for SQL generation.',
  ],
  'llava-llama3': [
    'LLaVA ajustado sobre Llama 3 Instruct: entiende imágenes y texto.',
    'LLaVA fine-tuned from Llama 3 Instruct: understands images and text.',
  ],
  qwq: [
    'QwQ, el modelo de razonamiento de la serie Qwen.',
    "QwQ, the Qwen series' reasoning model.",
  ],
  moondream: [
    'Modelo de visión y lenguaje pequeño, pensado para dispositivos modestos.',
    'Small vision-language model built to run efficiently on edge devices.',
  ],
  'qwen3-coder-next': [
    'Modelo de Alibaba para programar con agentes y desarrollo local.',
    "Alibaba's coding model for agentic workflows and local development.",
  ],
  'dolphin-llama3': [
    'Dolphin 2.9 sobre Llama 3 (8B y 70B): instrucciones, conversación y código.',
    'Dolphin 2.9 on Llama 3 (8B and 70B): instructions, conversation and coding.',
  ],
  'glm-4.7-flash': [
    'Modelo de la clase de 30B que busca equilibrio entre rendimiento y eficiencia, con herramientas.',
    '30B-class model balancing performance and efficiency, with tools and reasoning.',
  ],
  starcoder: [
    'Modelo de generación de código entrenado con más de 80 lenguajes de programación.',
    'Code generation model trained on 80+ programming languages.',
  ],
  cogito: [
    'Cogito v1 Preview: modelos de razonamiento híbrido de Deep Cogito, con herramientas.',
    "Cogito v1 Preview: Deep Cogito's hybrid reasoning models, with tools.",
  ],
  wizardcoder: [
    'Modelo de generación de código basado en WizardLM.',
    'Code generation model from the WizardLM line.',
  ],
  'dolphin-mixtral': [
    'Modelos Dolphin sin censura (8x7B y 8x22B) sobre Mixtral, buenos para programar.',
    'Uncensored Dolphin models (8x7B and 8x22B) on Mixtral, good at coding.',
  ],
  openhermes: [
    'OpenHermes 2.5: modelo de 7B ajustado por Teknium sobre Mistral con datos abiertos.',
    'OpenHermes 2.5: a 7B model fine-tuned by Teknium on Mistral with open data.',
  ],
  llama4: [
    'Colección multimodal de Meta: entiende imágenes y usa herramientas.',
    "Meta's multimodal collection: understands images and uses tools.",
  ],
  'dolphin-mistral': [
    'Dolphin sin censura basado en Mistral, bueno para programar (versión 2.8).',
    'Uncensored Dolphin model based on Mistral, good at coding (version 2.8).',
  ],
  'phi4-mini': [
    'Phi-4-mini de Microsoft: mejora el soporte multilingüe, el razonamiento y la llamada a funciones.',
    "Microsoft's Phi-4-mini: better multilingual support, reasoning and function calling.",
  ],
  hermes3: [
    'Hermes 3, la última versión de la serie Hermes de Nous Research, con herramientas.',
    "Hermes 3, the latest version of Nous Research's Hermes series, with tools.",
  ],
  'granite-code': [
    'Familia de modelos abiertos de IBM para programar.',
    "IBM's family of open foundation models for code.",
  ],
  'phi4-reasoning': [
    'Phi 4 reasoning: modelos de razonamiento de 14B parámetros y pesos abiertos.',
    'Phi 4 reasoning: 14B-parameter open-weight reasoning models.',
  ],
  'ministral-3': [
    'Familia Ministral 3 de Mistral AI, pensada para equipos modestos, con visión y herramientas.',
    "Mistral AI's Ministral 3 family for edge hardware, with vision and tools.",
  ],
  yi: [
    'Yi 1.5: modelo bilingüe (chino e inglés) de buen rendimiento.',
    'Yi 1.5: a high-performing bilingual (Chinese and English) model.',
  ],
  'dolphin-phi': [
    'Dolphin de 2.7B sin censura, basado en Phi de Microsoft Research.',
    'Uncensored 2.7B Dolphin model based on Microsoft Research’s Phi.',
  ],
  granite4: [
    'Granite 4 de IBM: mejor seguimiento de instrucciones y uso de herramientas para empresas.',
    "IBM's Granite 4: improved instruction following and tool use for enterprise.",
  ],
  phi: [
    'Phi-2: modelo de 2.7B de Microsoft Research con buen razonamiento y comprensión.',
    "Phi-2: Microsoft Research's 2.7B model with strong reasoning and language understanding.",
  ],
  'mistral-openorca': [
    'Mistral 7B ajustado con el conjunto de datos OpenOrca.',
    'Mistral 7B fine-tuned on the OpenOrca dataset.',
  ],
  magistral: [
    'Magistral: modelo de razonamiento pequeño y eficiente de 24B parámetros, de Mistral AI.',
    "Magistral: Mistral AI's small, efficient 24B reasoning model.",
  ],
  'nomic-embed-text-v2-moe': [
    'Modelo de embeddings multilingüe de mezcla de expertos para recuperar texto.',
    'Multilingual mixture-of-experts text embedding model for retrieval.',
  ],
  openchat: [
    'Familia de modelos abiertos entrenados con datos variados (versión 3.5-0106).',
    'Family of open models trained on varied data (version 3.5-0106).',
  ],
  codestral: [
    'Codestral: primer modelo de Mistral AI dedicado a generar código.',
    "Codestral: Mistral AI's first code-generation model.",
  ],
  vicuna: [
    'Modelo de conversación general basado en Llama y Llama 2, con contexto de 2K a 16K.',
    'General chat model based on Llama and Llama 2, with 2K to 16K context.',
  ],
  'mistral-large': [
    'Mistral Large 2: modelo insignia de Mistral con buen nivel en código, matemáticas y razonamiento.',
    "Mistral Large 2: Mistral's flagship for code, math and reasoning, with 128k context.",
  ],
  'wizard-vicuna-uncensored': [
    'Wizard Vicuna sin censura (7B, 13B y 30B) basado en Llama 2.',
    'Uncensored Wizard Vicuna (7B, 13B and 30B) based on Llama 2.',
  ],
  'deepseek-llm': [
    'Modelo de lenguaje de DeepSeek entrenado con 2 billones de tokens en dos idiomas.',
    "DeepSeek's language model trained on 2 trillion bilingual tokens.",
  ],
  falcon: [
    'Modelo del Technology Innovation Institute para resumir, generar texto y conversar.',
    'Technology Innovation Institute model for summarization, text generation and chat.',
  ],
  zephyr: [
    'Versiones ajustadas de Mistral y Mixtral para actuar como asistentes útiles.',
    'Fine-tuned versions of Mistral and Mixtral trained to act as helpful assistants.',
  ],
  glm4: [
    'Modelo general multilingüe de Zhipu con rendimiento competitivo con Llama 3.',
    'Strong multilingual general model with performance competitive with Llama 3.',
  ],
  'lfm2.5-thinking': [
    'LFM2.5: familia híbrida para dispositivos, con razonamiento y herramientas.',
    'LFM2.5: hybrid on-device model family, with reasoning and tools.',
  ],
  'nous-hermes': [
    'Modelos de uso general de Nous Research basados en Llama y Llama 2.',
    "Nous Research's general-purpose models based on Llama and Llama 2.",
  ],
  'llava-phi3': [
    'Pequeño modelo LLaVA ajustado desde Phi 3 Mini: entiende imágenes.',
    'Small LLaVA model fine-tuned from Phi 3 Mini that understands images.',
  ],
  'neural-chat': [
    'Modelo ajustado sobre Mistral con buena cobertura de dominios e idiomas.',
    'Mistral-based fine-tune with good domain and language coverage.',
  ],
  deepscaler: [
    'DeepSeek-R1-Distill-Qwen-1.5B ajustado para razonar con solo 1.5B parámetros.',
    'DeepSeek-R1-Distill-Qwen-1.5B fine-tuned for reasoning at only 1.5B parameters.',
  ],
  'deepseek-v2': [
    'Modelo de mezcla de expertos de DeepSeek, potente y económico.',
    "DeepSeek's strong, economical mixture-of-experts model.",
  ],
  wizardlm2: [
    'Modelo de Microsoft AI para conversación compleja, multilingüe, razonamiento y agentes.',
    "Microsoft AI's model for complex chat, multilingual use, reasoning and agents.",
  ],
  'llama2-chinese': [
    'Llama 2 ajustado para mejorar el diálogo en chino.',
    'Llama 2 fine-tuned to improve Chinese dialogue.',
  ],
  'qwen2-math': [
    'Modelos de Alibaba especializados en matemáticas, basados en Qwen2.',
    "Alibaba's math-specialised models built on Qwen2.",
  ],
  stablelm2: [
    'Stable LM 2: modelos de 1.6B y 12B entrenados con datos multilingües.',
    'Stable LM 2: 1.6B and 12B models trained on multilingual data.',
  ],
  openthinker: [
    'Familia de razonamiento totalmente abierta, hecha destilando DeepSeek-R1.',
    'Fully open reasoning family built by distilling DeepSeek-R1.',
  ],
  devstral: [
    'Devstral: modelo de código abierto para agentes de programación, de Mistral AI.',
    "Devstral: Mistral AI's open-source model for coding agents.",
  ],
  'granite3.3': [
    'Granite de IBM (2B y 8B) con contexto de 128K, ajustado para razonar y seguir instrucciones.',
    'IBM Granite (2B and 8B) with 128K context, tuned for reasoning and instruction following.',
  ],
  'yi-coder': [
    'Modelos de código abierto para programar con menos de 10B parámetros.',
    'Open-source code models with under 10B parameters.',
  ],
  codeqwen: [
    'CodeQwen1.5: modelo de lenguaje preentrenado con mucho código.',
    'CodeQwen1.5: a language model pretrained on a large amount of code.',
  ],
  aya: [
    'Aya 23 de Cohere: modelos multilingües que admiten 23 idiomas.',
    "Cohere's Aya 23: multilingual models supporting 23 languages.",
  ],
  lfm2: [
    'LFM2: familia híbrida para dispositivos; LFM2-24B-A2B es el mayor de ellos. Con herramientas.',
    'LFM2: hybrid on-device family; LFM2-24B-A2B is its largest model. With tools.',
  ],
  'nous-hermes2': [
    'Modelos de Nous Research buenos para temas científicos y programación.',
    "Nous Research's models, strong at scientific discussion and coding.",
  ],
  'wizard-math': [
    'Modelo centrado en problemas de matemáticas y lógica.',
    'Model focused on math and logic problems.',
  ],
  internlm2: [
    'InternLM2.5: modelo de 7B pensado para casos prácticos, con buen razonamiento.',
    'InternLM2.5: a 7B model for practical scenarios with strong reasoning.',
  ],
  'stable-code': [
    'Stable Code 3B: modelo para programar con variantes de instrucciones y de completado.',
    'Stable Code 3B: a coding model with instruct and completion variants.',
  ],
  'llama-guard3': [
    'Llama Guard 3: modelos para clasificar la seguridad de entradas y respuestas de un modelo.',
    'Llama Guard 3: models that classify the safety of LLM inputs and responses.',
  ],
  'aya-expanse': [
    'Modelos de Cohere For AI con buen rendimiento en 23 idiomas, con herramientas.',
    "Cohere For AI's models that perform well across 23 languages, with tools.",
  ],
  xwinlm: ['Modelo de conversación basado en Llama 2.', 'Conversational model based on Llama 2.'],
  'granite3.1-dense': [
    'Granite de IBM (2B y 8B): modelos densos solo de texto entrenados con más de 12T tokens.',
    'IBM Granite (2B and 8B): text-only dense models trained on over 12T tokens.',
  ],
  'granite3-dense': [
    'Granite de IBM (2B y 8B) para herramientas y generación aumentada con recuperación (RAG).',
    'IBM Granite (2B and 8B) for tool use and retrieval-augmented generation (RAG).',
  ],
  dolphincoder: [
    'Variante sin censura de Dolphin (7B y 15B) basada en StarCoder2, para programar.',
    'Uncensored Dolphin variant (7B and 15B) based on StarCoder2, for coding.',
  ],
  'phi3.5': [
    'Modelo ligero de 3.8B parámetros de Microsoft.',
    "Microsoft's lightweight 3.8B-parameter model.",
  ],
  'llama3-chatqa': [
    'Modelo de NVIDIA basado en Llama 3 para preguntas y respuestas conversacionales y RAG.',
    "NVIDIA's Llama 3-based model for conversational Q&A and RAG.",
  ],
  'samantha-mistral': [
    'Asistente de compañía entrenado en filosofía, psicología y relaciones personales, sobre Mistral.',
    'Companion assistant trained on philosophy, psychology and relationships, based on Mistral.',
  ],
  'yarn-llama2': [
    'Extensión de Llama 2 con contexto de hasta 128k tokens.',
    'Llama 2 extension supporting up to 128k tokens of context.',
  ],
  'granite3.2-vision': [
    'Modelo compacto de visión y lenguaje de IBM para entender documentos visuales.',
    "IBM's compact vision-language model for visual document understanding.",
  ],
  'llama3-gradient': [
    'Llama 3 8B con el contexto ampliado de 8k a más de 1M de tokens.',
    'Llama 3 8B with context extended from 8k to over 1M tokens.',
  ],
  'llama3-groq-tool-use': [
    'Modelos de Groq para uso de herramientas y llamada a funciones.',
    "Groq's models for tool use and function calling.",
  ],
  'phind-codellama': [
    'Modelo de generación de código basado en Code Llama.',
    'Code generation model based on Code Llama.',
  ],
  'starling-lm': [
    'Modelo de conversación entrenado por refuerzo con retroalimentación de IA.',
    'Chat model trained by reinforcement learning from AI feedback.',
  ],
  'mistral-small3.1': [
    'Mistral Small 3.1: añade visión y mejora el contexto largo, con herramientas.',
    'Mistral Small 3.1: adds vision and better long context, with tools.',
  ],
  'granite3-moe': [
    'Primeros modelos Granite de mezcla de expertos de IBM (1B y 3B), de baja latencia.',
    "IBM's first Granite mixture-of-experts models (1B and 3B), for low latency.",
  ],
  'stable-beluga': [
    'Llama 2 ajustado con un conjunto de datos al estilo Orca.',
    'Llama 2 fine-tuned on an Orca-style dataset.',
  ],
  solar: [
    'Modelo compacto de 10.7B para conversaciones de un solo turno.',
    'Compact 10.7B model for single-turn conversation.',
  ],
  shieldgemma: [
    'Modelos de Google que evalúan la seguridad de textos de entrada y salida.',
    "Google's models that evaluate the safety of text inputs and outputs.",
  ],
  orca2: [
    'Orca 2 de Microsoft Research: Llama 2 ajustado para razonar.',
    "Microsoft Research's Orca 2: Llama 2 fine-tuned for reasoning.",
  ],
  deepcoder: [
    'DeepCoder: modelo de código totalmente abierto de 14B (y una versión de 1.5B).',
    'DeepCoder: a fully open 14B coding model (and a 1.5B version).',
  ],
  'reader-lm': [
    'Modelos que convierten HTML en Markdown.',
    'Models that convert HTML content to Markdown.',
  ],
  'paraphrase-multilingual': [
    'Modelo de sentence-transformers para agrupar y buscar por significado en varios idiomas.',
    'Sentence-transformers model for clustering and semantic search across languages.',
  ],
  'llama-pro': [
    'Ampliación de Llama 2 que une lenguaje general y conocimiento de dominios específicos.',
    'Llama 2 expansion combining general language with domain-specific knowledge.',
  ],
  'yarn-mistral': [
    'Extensión de Mistral con ventanas de contexto de 64K o 128K.',
    'Mistral extension supporting 64K or 128K context windows.',
  ],
  nexusraven: [
    'Modelo de 13B ajustado para llamar a funciones.',
    '13B instruction-tuned model for function calling.',
  ],
  meditron: [
    'Modelo de lenguaje médico abierto adaptado desde Llama 2.',
    'Open-source medical language model adapted from Llama 2.',
  ],
  bakllava: [
    'Modelo multimodal: Mistral 7B con la arquitectura LLaVA para entender imágenes.',
    'Multimodal model: Mistral 7B with the LLaVA architecture, understands images.',
  ],
  'command-r': [
    'Command R de Cohere: modelo de lenguaje pensado para conversar y para trabajar con contextos largos.',
    "Cohere's Command R: a language model built for conversation and long-context work.",
  ],
  'command-r-plus': [
    'Command R+ de Cohere: modelo potente y escalable para casos reales de empresa.',
    "Cohere's Command R+: a powerful, scalable model for real-world enterprise use.",
  ],
  ornith: [
    'Familia abierta que se mejora a sí misma, orientada a programar con agentes.',
    'Self-improving open model family aimed at agentic coding.',
  ],
  'exaone-deep': [
    'EXAONE Deep: modelos de razonamiento (matemáticas y código) de 2.4B a 32B.',
    'EXAONE Deep: reasoning models (math and coding) from 2.4B to 32B.',
  ],
  'deepseek-v3.1': [
    'DeepSeek-V3.1-Terminus: modelo híbrido con modo de razonamiento y sin él.',
    'DeepSeek-V3.1-Terminus: hybrid model with thinking and non-thinking modes.',
  ],
  tinydolphin: [
    'Modelo experimental de 1.1B entrenado con Dolphin 2.8, sobre TinyLlama.',
    'Experimental 1.1B model trained on Dolphin 2.8, based on TinyLlama.',
  ],
  medllama2: [
    'Llama 2 ajustado para responder preguntas médicas con datos abiertos.',
    'Llama 2 fine-tuned to answer medical questions with open data.',
  ],
  'nemotron-mini': [
    'Modelo pequeño de NVIDIA para juegos de rol, RAG y llamada a funciones.',
    "NVIDIA's small model for roleplay, RAG Q&A and function calling.",
  ],
  'deepseek-ocr': [
    'Modelo de visión y lenguaje de DeepSeek que hace OCR de forma eficiente.',
    "DeepSeek's vision-language model for token-efficient OCR.",
  ],
  codegeex4: [
    'Modelo versátil para desarrollo de software, incluido el completado de código.',
    'Versatile model for software development, including code completion.',
  ],
  opencoder: [
    'Familia abierta y reproducible para programar, de 1.5B y 8B, en inglés y chino.',
    'Open, reproducible code model family (1.5B and 8B) with English and Chinese chat.',
  ],
  'granite4.1': [
    'Granite 4.1 de IBM: modelos abiertos para empresa, con código, RAG y varios idiomas.',
    "IBM's Granite 4.1: enterprise-ready open models covering coding, RAG and many languages.",
  ],
  'wizardlm-uncensored': [
    'Versión sin censura del modelo WizardLM.',
    'Uncensored version of the WizardLM model.',
  ],
  nemotron: [
    'Llama-3.1-Nemotron-70B-Instruct: Llama 3.1 de 70B ajustado por NVIDIA para dar respuestas más útiles.',
    "Llama-3.1-Nemotron-70B-Instruct: NVIDIA's 70B Llama 3.1 tuned for more helpful answers.",
  ],
  reflection: [
    'Modelo entrenado con la técnica Reflection-tuning para detectar y corregir sus errores.',
    'Model trained with Reflection-tuning to detect and fix its own mistakes.',
  ],
  'exaone3.5': [
    'EXAONE 3.5: modelos bilingües (inglés y coreano) de 2.4B a 32B, de LG.',
    "EXAONE 3.5: LG's bilingual (English and Korean) models from 2.4B to 32B.",
  ],
  codeup: [
    'Modelo de generación de código basado en Llama 2.',
    'Code generation model based on Llama 2.',
  ],
  'qwen3-next': [
    'Primera entrega de la serie Qwen3-Next: eficiente en parámetros y rápida al inferir.',
    'First of the Qwen3-Next series: parameter-efficient and fast at inference.',
  ],
  'athene-v2': [
    'Athene-V2: modelo de 72B bueno en código, matemáticas y extracción de registros.',
    'Athene-V2: a 72B model strong at code completion, math and log extraction.',
  ],
  'nous-hermes2-mixtral': [
    'Nous Hermes 2 de Nous Research, entrenado sobre Mixtral.',
    "Nous Research's Nous Hermes 2, trained on Mixtral.",
  ],
  everythinglm: [
    'Modelo sin censura basado en Llama 2 con contexto de 16K.',
    'Uncensored Llama 2-based model with a 16K context window.',
  ],
  megadolphin: [
    'MegaDolphin 2.2 de 120B, hecho entrelazando Dolphin 2.2 70B consigo mismo.',
    'MegaDolphin 2.2 (120B), made by interleaving Dolphin 2.2 70B with itself.',
  ],
  nuextract: [
    'Modelo de 3.8B basado en Phi-3 ajustado para extraer información.',
    '3.8B model based on Phi-3, fine-tuned for information extraction.',
  ],
  mathstral: [
    'Mathstral: modelo de 7B de Mistral AI para razonamiento matemático y ciencia.',
    "Mathstral: Mistral AI's 7B model for math reasoning and science.",
  ],
  'solar-pro': [
    'Solar Pro Preview: modelo de 22B diseñado para caber en una sola GPU.',
    'Solar Pro Preview: a 22B model designed to fit on a single GPU.',
  ],
  magicoder: [
    'Familia de modelos de 7B para programar, entrenados con datos sintéticos (OSS-Instruct).',
    '7B code model family trained on synthetic instruction data (OSS-Instruct).',
  ],
  notus: [
    'Modelo de conversación de 7B ajustado con datos de calidad, basado en Zephyr.',
    '7B chat model fine-tuned on high-quality data, based on Zephyr.',
  ],
  'stablelm-zephyr': [
    'Modelo de conversación ligero que responde sin necesitar equipos potentes.',
    'Lightweight chat model that responds well without high-end hardware.',
  ],
  falcon2: [
    'Falcon2: modelo de 11B parámetros entrenado con 5T tokens por TII.',
    'Falcon2: an 11B-parameter model trained on 5T tokens by TII.',
  ],
  notux: [
    'Modelo de mezcla de expertos ajustado con datos de calidad.',
    'Mixture-of-experts model fine-tuned on high-quality data.',
  ],
  'bespoke-minicheck': [
    'Modelo para comprobar hechos (verificar afirmaciones), de Bespoke Labs.',
    'Fact-checking model from Bespoke Labs.',
  ],
  'duckdb-nsql': [
    'Modelo de 7B de MotherDuck y Numbers Station que convierte texto en SQL.',
    '7B text-to-SQL model by MotherDuck and Numbers Station.',
  ],
  'firefunction-v2': [
    'Modelo de pesos abiertos basado en Llama 3 para llamar a funciones.',
    'Open-weight function-calling model based on Llama 3.',
  ],
  mistrallite: [
    'Mistral ajustado para procesar contextos largos.',
    'Mistral fine-tuned for processing long contexts.',
  ],
  'ornith-1.5': [
    'Ornith-1.5: paso hacia modelos que se mejoran a sí mismos de extremo a extremo; ve imágenes y razona.',
    'Ornith-1.5: a step toward end-to-end self-improvement; understands images and reasons.',
  ],
  'wizard-vicuna': [
    'Wizard Vicuna: modelo de 13B basado en Llama 2.',
    'Wizard Vicuna: a 13B model based on Llama 2.',
  ],
  'rnj-1': [
    'Rnj-1: familia densa de 8B de Essential AI, entrenada desde cero y orientada a código y ciencias.',
    "Rnj-1: Essential AI's dense 8B family trained from scratch, aimed at code and STEM.",
  ],
  'open-orca-platypus2': [
    'Mezcla de OpenChat/Open Orca y Platypus 2, para conversar y programar.',
    'Merge of Open Orca OpenChat and Platypus 2, for chat and code generation.',
  ],
  codebooga: [
    'Modelo de código creado fusionando otros dos modelos de código.',
    'Code instruct model made by merging two existing code models.',
  ],
  goliath: [
    'Modelo de lenguaje que combina dos Llama 2 70B ajustados en uno.',
    'Language model combining two fine-tuned Llama 2 70B models into one.',
  ],
  'snowflake-arctic-embed2': [
    'Arctic Embed 2.0 de Snowflake: embeddings multilingües sin perder rendimiento en inglés.',
    "Snowflake's Arctic Embed 2.0: multilingual embeddings without losing English performance.",
  ],
  medgemma: [
    'Variantes de Gemma 3 entrenadas para comprender texto e imágenes médicas.',
    'Gemma 3 variants trained for medical text and image understanding.',
  ],
  'olmo-3': [
    'Olmo 3: modelos de lenguaje abiertos del Allen Institute, con razonamiento y herramientas.',
    "Olmo 3: Allen Institute's open language models, with reasoning and tools.",
  ],
  'granite3.2': [
    'Granite 3.2 de IBM: modelos de contexto largo ajustados para razonar.',
    'IBM Granite 3.2: long-context models fine-tuned for thinking.',
  ],
  'muse-glimmer': [
    'Modelo abierto de Meta de 30B para agentes locales siempre activos; cabe en una sola GPU.',
    "Meta's open 30B model for always-on local agents; fits on a single GPU.",
  ],
  'granite-embedding': [
    'Modelos de embeddings de IBM (30M y 278M): el pequeño solo en inglés.',
    'IBM embedding models (30M and 278M); the small one is English-only.',
  ],
  sailor2: [
    'Modelos multilingües para el sudeste asiático, de 1B, 8B y 20B parámetros.',
    'Multilingual models for South-East Asia in 1B, 8B and 20B parameters.',
  ],
  'mistral-medium-3.5': [
    'Mistral Medium 3.5: une instrucciones, razonamiento y código en un solo modelo, con visión.',
    'Mistral Medium 3.5: merges instruction following, reasoning and coding, with vision.',
  ],
  'r1-1776': [
    'DeepSeek-R1 reentrenado por Perplexity para dar información objetiva, precisa y basada en hechos.',
    'DeepSeek-R1 post-trained by Perplexity to give unbiased, factual answers.',
  ],
  tulu3: [
    'Tülu 3 del Allen Institute: modelos que siguen instrucciones, con datos y código abiertos.',
    "Allen Institute's Tülu 3: instruction-following models with open data and code.",
  ],
  'lfm2.5': [
    'LFM2.5-8B-A1B: modelo para dispositivos, rápido al llamar a herramientas en equipos de consumo.',
    'LFM2.5-8B-A1B: an edge model for fast tool calling on consumer hardware.',
  ],
  dbrx: [
    'DBRX de Databricks: modelo abierto de uso general.',
    "Databricks' DBRX: an open general-purpose model.",
  ],
  'devstral-2': [
    'Modelo de 123B que usa herramientas para explorar y editar código, para agentes de programación.',
    '123B model that uses tools to explore and edit codebases, for coding agents.',
  ],
  'command-r7b': [
    'El menor de la serie R de Cohere: rápido y eficiente en GPU de consumo, con herramientas.',
    "Smallest model of Cohere's R series: fast and efficient on commodity GPUs, with tools.",
  ],
  'granite3-guardian': [
    'Granite Guardian 3.0 de IBM (2B y 8B): detecta riesgos en mensajes y respuestas.',
    'IBM Granite Guardian 3.0 (2B and 8B): detects risks in prompts and responses.',
  ],
  alfred: [
    'Modelo conversacional robusto para chat e instrucciones.',
    'Robust conversational model for chat and instruct use.',
  ],
  'granite4.2': [
    'Granite 4.2 de IBM: modelos abiertos para empresa, con varios idiomas, código y RAG.',
    "IBM's Granite 4.2: enterprise-ready open models with multilingual, coding and RAG support.",
  ],
  'phi4-mini-reasoning': [
    'Phi 4 mini reasoning: modelo ligero que equilibra eficiencia y razonamiento.',
    'Phi 4 mini reasoning: a lightweight model balancing efficiency and reasoning.',
  ],
  'olmo-3.1': [
    'Olmo 3.1: modelos de lenguaje abiertos del Allen Institute, con razonamiento y herramientas.',
    "Olmo 3.1: Allen Institute's open language models, with reasoning and tools.",
  ],
  'deepseek-v2.5': [
    'Versión mejorada de DeepSeek-V2 que une sus capacidades generales y de código.',
    'Upgraded DeepSeek-V2 combining its chat and coding abilities.',
  ],
  'bge-large': [
    'Modelo de embeddings de BAAI que convierte texto en vectores.',
    'BAAI embedding model that maps text to vectors.',
  ],
  smallthinker: [
    'Modelo pequeño de razonamiento ajustado desde Qwen 2.5 3B Instruct.',
    'Small reasoning model fine-tuned from Qwen 2.5 3B Instruct.',
  ],
  'command-a': [
    'Modelo de 111B de Cohere para empresas que necesitan rapidez, seguridad y calidad.',
    "Cohere's 111B model for enterprises needing fast, secure, high-quality AI.",
  ],
  'cogito-2.1': [
    'Cogito v2.1: modelos generativos ajustados para instrucciones, con licencia MIT.',
    'Cogito v2.1: instruction-tuned generative models under the MIT license.',
  ],
  'bonsai-2': [
    'Bonsai 2 de Prism ML: modelos de visión con pesos ternarios, más pequeños y de calidad cercana.',
    "Prism ML's Bonsai 2: vision models with ternary weights, smaller at close-to-full quality.",
  ],
  'medgemma1.5': [
    'MedGemma 1.5 4B: versión actualizada del modelo médico MedGemma 4B.',
    'MedGemma 1.5 4B: an updated version of the MedGemma 4B medical model.',
  ],
  'embeddinggemma-2': [
    'EmbeddingGemma 2: modelo de embeddings multimodal de Google basado en la arquitectura Gemma 4.',
    "EmbeddingGemma 2: Google's multimodal embedding model on the Gemma 4 architecture.",
  ],
  functiongemma: [
    'Versión de Gemma 3 270M de Google ajustada específicamente para llamar a funciones.',
    "Google's Gemma 3 270M fine-tuned specifically for function calling.",
  ],
  'marco-o1': [
    'Modelo de razonamiento abierto de Alibaba International (AIDC-AI) para problemas reales.',
    'Open reasoning model from Alibaba International (AIDC-AI) for real-world problems.',
  ],
  'command-r7b-arabic': [
    'Command R7B de Cohere mejorado para árabe, para uso empresarial.',
    "Cohere's Command R7B tuned for Arabic, for enterprise use.",
  ],
  'laguna-s-2.1': [
    'Laguna S 2.1: modelo de 118B (8B activos) para trabajo de largo plazo, con razonamiento.',
    'Laguna S 2.1: a 118B (8B active) model for long-horizon work, with reasoning.',
  ],
  'gpt-oss-safeguard': [
    'Modelos de razonamiento sobre seguridad (20B y 120B) basados en gpt-oss.',
    'Safety reasoning models (20B and 120B) built on gpt-oss.',
  ],
  phonon: [
    'Phonon de Gradium: familia de texto a voz que genera el audio mientras lee.',
    "Gradium's Phonon: a text-to-speech family that generates speech as it reads.",
  ],
  'laguna-xs-2.1': [
    'Laguna XS 2.1: mezcla de expertos de 33B (3B activos) para programar con agentes.',
    'Laguna XS 2.1: a 33B mixture-of-experts (3B active) for agentic coding.',
  ],
  d3: [
    'Convierte texto, datos e imágenes en opciones puntuadas, respuestas sí/no y valoraciones.',
    'Turns text, structured data and images into scored choices, yes/no answers and ratings.',
  ],
  'strands-decider': [
    'Modelo de decisión de 2B de Strands Agents para clasificar, enrutar y puntuar rápido.',
    "Strands Agents' 2B decision model for fast classification, routing and scoring.",
  ],
  flint: [
    'Flint: mezcla de expertos de 39.8B de Recursive, hecha para agentes de programación.',
    "Flint: Recursive's 39.8B mixture-of-experts model for coding agents.",
  ],
  'minicpm-v4.6': [
    'MLLM de bolsillo para entender imágenes y vídeo con muy poco consumo.',
    'Pocket-sized multimodal model for efficient image and video understanding.',
  ],
  'nemotron-3.5-bolt': [
    'Modelo compacto de visión y lenguaje de NVIDIA para programar, razonar y usar herramientas en local.',
    "NVIDIA's compact vision-language model for local coding, reasoning and tool use.",
  ],
  d1: [
    'd1: modelo de decisión de 3B de Liquid AI, basado en LFM2.5-VL-3B.',
    "d1: Liquid AI's 3B decision model, built on LFM2.5-VL-3B.",
  ],
  'north-mini-code-1.0': [
    'North Mini Code de Cohere: mezcla de expertos de 30B (3B activos) para programar con agentes.',
    "Cohere's North Mini Code: a 30B mixture-of-experts (3B active) for agentic software work.",
  ],
  'autotrust-jev': [
    'Modelos de decisión de AutoTrust: devuelven opciones, probabilidades sí/no y valoraciones.',
    'AutoTrust decision models: return choices, yes/no probabilities and ratings.',
  ],
  'minicpm-v4.5': [
    'MLLM para imágenes sueltas o varias y vídeo de alta velocidad de cuadros, apto para móviles.',
    'Multimodal model for single or multiple images and high-FPS video, phone-friendly.',
  ],
  'd1-omni': [
    'd1-omni: modelo de decisión multimodal de 600M de Liquid AI.',
    "d1-omni: Liquid AI's 600M multimodal decision model.",
  ],
  'pplx-decider-flash': [
    'Modelo de decisión de 4B de Perplexity, basado en Qwen3.5-4B.',
    "Perplexity's 4B decision model, built on Qwen3.5-4B.",
  ],
  'pplx-decider': [
    'Modelo de decisión de 27B de Perplexity, ajustado desde Qwen3.8-27B.',
    "Perplexity's 27B decision model, fine-tuned from Qwen3.8-27B.",
  ],
  'granite4.1-guardian': [
    'Granite Guardian 4.1 de IBM: evalúa si mensajes y respuestas cumplen unos criterios de seguridad.',
    'IBM Granite Guardian 4.1: judges whether prompts and responses meet safety criteria.',
  ],
  'laguna-xs.2': [
    'Laguna XS.2: mezcla de expertos de 33B (3B activos) para programar con agentes.',
    'Laguna XS.2: a 33B mixture-of-experts (3B active) for agentic coding.',
  ],
  'flint-1.1': [
    'Flint 1.1: mezcla de expertos de 39.8B de Recursive para agentes de programación, con contexto de 256K.',
    "Flint 1.1: Recursive's 39.8B mixture-of-experts for coding agents, with a 256K context.",
  ],
};
