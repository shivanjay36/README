import os
import numpy as np
from typing import List, Dict

# Optional imports with graceful fallback
try:
    from sentence_transformers import SentenceTransformer
    SENTENCE_TRANSFORMERS_AVAILABLE = True
except ImportError:
    SENTENCE_TRANSFORMERS_AVAILABLE = False
    print("Warning: sentence-transformers not available")

try:
    import faiss
    FAISS_AVAILABLE = True
except ImportError:
    FAISS_AVAILABLE = False
    print("Warning: FAISS not available - RAG will use simple text matching")

class RAGEngine:
    def __init__(self):
        self.model = None
        self.index = None
        self.documents = []
        self.embeddings = None
        
        if not SENTENCE_TRANSFORMERS_AVAILABLE or not FAISS_AVAILABLE:
            print("RAG Engine initialized in fallback mode (no semantic search)")
            self.build_index()  # Will use simple text matching
        else:
            self.load_model()
            self.build_index()
    
    def load_model(self):
        """Load sentence transformer model"""
        if not SENTENCE_TRANSFORMERS_AVAILABLE:
            raise ImportError("sentence-transformers not installed")
        print("Loading sentence transformer model...")
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        print("Model loaded!")
    
    def load_documents(self) -> List[str]:
        """Load documents from markdown files with better chunking"""
        script_dir = os.path.dirname(os.path.abspath(__file__))
        doc_names = ['basics.md', 'argo_overview.md', 'fish_ocean_relations.md', 'water_quality.md', 'general_qa.md']
        
        # Try multiple paths
        doc_paths = []
        for name in doc_names:
            paths = [
                os.path.join(script_dir, 'docs', name),
                f'backend/docs/{name}',
                f'docs/{name}'
            ]
            doc_paths.append(paths)
        
        documents = []
        for paths in doc_paths:
            found = False
            for doc_file in paths:
                if os.path.exists(doc_file):
                    with open(doc_file, 'r', encoding='utf-8') as f:
                        content = f.read()
                        # Better chunking: split by paragraphs, then by sentences for longer paragraphs
                        paragraphs = [p.strip() for p in content.split('\n\n') if p.strip()]
                        for para in paragraphs:
                            # If paragraph is too long (>500 chars), split by sentences
                            if len(para) > 500:
                                sentences = para.split('. ')
                                current_chunk = ""
                                for sent in sentences:
                                    if len(current_chunk) + len(sent) < 400:
                                        current_chunk += sent + ". "
                                    else:
                                        if current_chunk.strip():
                                            documents.append(current_chunk.strip())
                                        current_chunk = sent + ". "
                                if current_chunk.strip():
                                    documents.append(current_chunk.strip())
                            else:
                                documents.append(para)
                    found = True
                    break
            if not found:
                print(f"Warning: Could not find {os.path.basename(paths[0])}")
        
        return documents
    
    def build_index(self):
        """Build FAISS index from documents"""
        self.documents = self.load_documents()
        
        if not self.documents:
            print("No documents found. RAG will return empty results.")
            self.index = None
            return
        
        if not FAISS_AVAILABLE or not SENTENCE_TRANSFORMERS_AVAILABLE:
            print(f"Using simple text matching for {len(self.documents)} documents")
            self.index = None
            return
        
        print("Building FAISS index...")
        # Generate embeddings
        self.embeddings = self.model.encode(self.documents, show_progress_bar=True)
        
        # Create FAISS index
        dimension = self.embeddings.shape[1]
        self.index = faiss.IndexFlatL2(dimension)
        
        # Normalize embeddings for cosine similarity (L2 normalization)
        faiss.normalize_L2(self.embeddings)
        self.index.add(self.embeddings.astype('float32'))
        
        print(f"Index built with {len(self.documents)} documents")
    
    def query(self, query_text: str, top_k: int = 5) -> Dict:
        """Query the RAG system"""
        if len(self.documents) == 0:
            return {
                'answer': "No documents available. Please ensure documentation files exist.",
                'context': []
            }
        
        # Fallback to simple text matching if FAISS not available
        if self.index is None or not FAISS_AVAILABLE:
            return self._simple_text_search(query_text, top_k)
        
        # Use FAISS semantic search
        try:
            # Encode query
            query_embedding = self.model.encode([query_text])
            faiss.normalize_L2(query_embedding)
            
            # Search
            distances, indices = self.index.search(query_embedding.astype('float32'), top_k)
            
            # Retrieve contexts
            contexts = [self.documents[idx] for idx in indices[0]]
            
            # Simple answer generation (concatenate top contexts)
            answer = self._generate_answer(query_text, contexts)
            
            return {
                'answer': answer,
                'context': contexts,
                'distances': distances[0].tolist()
            }
        except Exception as e:
            print(f"Error in FAISS search: {e}, falling back to text search")
            return self._simple_text_search(query_text, top_k)
    
    def _simple_text_search(self, query_text: str, top_k: int = 5) -> Dict:
        """Simple text-based search fallback"""
        query_lower = query_text.lower()
        query_words = set(query_lower.split())
        
        # Score documents by word overlap
        scored_docs = []
        for i, doc in enumerate(self.documents):
            doc_lower = doc.lower()
            doc_words = set(doc_lower.split())
            overlap = len(query_words & doc_words)
            scored_docs.append((overlap, i, doc))
        
        # Sort by score and take top_k
        scored_docs.sort(reverse=True, key=lambda x: x[0])
        contexts = [doc for _, _, doc in scored_docs[:top_k]]
        
        answer = self._generate_answer(query_text, contexts)
        
        return {
            'answer': answer,
            'context': contexts,
            'distances': []
        }
    
    def _generate_answer(self, query: str, contexts: List[str]) -> str:
        """Generate comprehensive answer from multiple contexts"""
        if not contexts:
            return "I don't have specific information about that topic in my knowledge base. Please try asking about ocean parameters (temperature, oxygen, salinity), fish habitats, Argo floats, or water quality."
        
        query_lower = query.lower()
        
        # Combine and synthesize information from multiple contexts
        combined_info = []
        seen_points = set()
        
        for ctx in contexts[:5]:  # Use top 5 contexts
            # Extract key information from context
            sentences = ctx.split('. ')
            for sent in sentences:
                sent_lower = sent.lower()
                # Check if sentence is relevant to query
                query_words = set(query_lower.split())
                sent_words = set(sent_lower.split())
                overlap = len(query_words & sent_words)
                
                if overlap > 0 and sent.strip() not in seen_points:
                    combined_info.append(sent.strip())
                    seen_points.add(sent.strip())
        
        # Generate comprehensive answer based on query type
        if any(word in query_lower for word in ['oxygen', 'o2', 'dissolved', 'hypoxic', 'anoxic']):
            answer = "**About Dissolved Oxygen in Oceans:**\n\n"
            answer += "Dissolved oxygen is critical for marine life. "
            answer += " ".join([info for info in combined_info if any(w in info.lower() for w in ['oxygen', 'o2', 'hypoxic', 'mg/l'])][:3])
            answer += "\n\n**Key Points:**\n"
            answer += "• Most fish require >3 mg/L minimum, >5 mg/L for optimal health\n"
            answer += "• Low oxygen (<2 mg/L) creates 'dead zones' where fish cannot survive\n"
            answer += "• Temperature inversely affects oxygen solubility - warmer water holds less oxygen\n"
            answer += "• Low oxygen causes stress, reduced growth, and forces fish migration\n"
        
        elif any(word in query_lower for word in ['temperature', 'temp', 'warm', 'cold', 'thermal']):
            answer = "**About Ocean Temperature:**\n\n"
            answer += "Temperature is a fundamental parameter affecting marine ecosystems. "
            answer += " ".join([info for info in combined_info if any(w in info.lower() for w in ['temperature', 'temp', 'celsius', '°c'])][:3])
            answer += "\n\n**Key Points:**\n"
            answer += "• Optimal temperature for many temperate fish: 15-20°C\n"
            answer += "• Temperature affects metabolic rates, growth, and reproduction\n"
            answer += "• Warmer water holds less dissolved oxygen\n"
            answer += "• Extreme temperatures can be lethal to fish\n"
        
        elif any(word in query_lower for word in ['fish', 'habitat', 'population', 'quantity', 'quality', 'fishing', 'species']):
            answer = "**About Fish Habitats and Populations:**\n\n"
            answer += "Fish populations depend on multiple ocean parameters working together. "
            answer += " ".join([info for info in combined_info if any(w in info.lower() for w in ['fish', 'habitat', 'population', 'species', 'growth'])][:4])
            answer += "\n\n**Optimal Conditions:**\n"
            answer += "• Temperature: 15-20°C for temperate species\n"
            answer += "• Oxygen: >5 mg/L for healthy populations\n"
            answer += "• Chlorophyll: >1 mg/L indicates productive waters\n"
            answer += "• Depth: Most commercial fish in 0-500m range\n"
            answer += "• Nutrients: Balanced nitrate and phosphate support food webs\n"
        
        elif any(word in query_lower for word in ['nutrient', 'nitrate', 'phosphate', 'chlorophyll', 'phytoplankton', 'productivity']):
            answer = "**About Ocean Nutrients and Productivity:**\n\n"
            answer += "Nutrients drive the marine food web. "
            answer += " ".join([info for info in combined_info if any(w in info.lower() for w in ['nutrient', 'nitrate', 'phosphate', 'chlorophyll', 'phytoplankton'])][:4])
            answer += "\n\n**Key Points:**\n"
            answer += "• Nitrate and phosphate support phytoplankton growth (base of food chain)\n"
            answer += "• Chlorophyll-a indicates phytoplankton biomass and productivity\n"
            answer += "• Higher chlorophyll (>1 mg/L) = more productive waters = more fish\n"
            answer += "• Excess nutrients can cause harmful algal blooms\n"
        
        elif any(word in query_lower for word in ['argo', 'float', 'sensor', 'measurement', 'data collection']):
            answer = "**About Argo Floats:**\n\n"
            answer += "Argo floats are autonomous oceanographic instruments. "
            answer += " ".join([info for info in combined_info if any(w in info.lower() for w in ['argo', 'float', 'sensor', 'measurement'])][:3])
            answer += "\n\n**Key Information:**\n"
            answer += "• Argo floats measure temperature, salinity, oxygen, and other parameters\n"
            answer += "• They drift at depth and surface periodically to transmit data\n"
            answer += "• Data helps predict fish habitat quality and quantity\n"
        
        elif any(word in query_lower for word in ['salinity', 'salt', 'psu']):
            answer = "**About Ocean Salinity:**\n\n"
            answer += "Salinity affects marine life distribution and physiology. "
            answer += " ".join([info for info in combined_info if any(w in info.lower() for w in ['salinity', 'salt', 'psu'])][:3])
            answer += "\n\n**Key Points:**\n"
            answer += "• Typical ocean salinity: 34-36 PSU\n"
            answer += "• Affects osmoregulation and species distribution\n"
            answer += "• Coastal areas: 30-34 PSU, High evaporation zones: 36-38 PSU\n"
        
        elif any(word in query_lower for word in ['depth', 'deep', 'shallow', 'meters', 'pressure']):
            answer = "**About Ocean Depth:**\n\n"
            answer += "Depth significantly impacts marine ecosystems. "
            answer += " ".join([info for info in combined_info if any(w in info.lower() for w in ['depth', 'deep', 'meters', 'zone'])][:3])
            answer += "\n\n**Key Points:**\n"
            answer += "• Epipelagic zone (0-200m): Most productive, well-lit\n"
            answer += "• Most commercial fish inhabit upper 500 meters\n"
            answer += "• Depth affects light, pressure, temperature, and nutrient mixing\n"
        
        else:
            # General comprehensive answer
            answer = "**Based on Ocean Intelligence Data:**\n\n"
            if combined_info:
                answer += " ".join(combined_info[:5])
            else:
                answer += contexts[0]
            answer += "\n\n**General Information:**\n"
            answer += "Ocean parameters work together to determine fish habitat quality:\n"
            answer += "• Temperature (optimal: 15-20°C)\n"
            answer += "• Oxygen levels (>5 mg/L optimal)\n"
            answer += "• Nutrients (nitrate, phosphate) support food webs\n"
            answer += "• Chlorophyll indicates productivity\n"
            answer += "• Depth affects light and mixing\n"
        
        return answer

