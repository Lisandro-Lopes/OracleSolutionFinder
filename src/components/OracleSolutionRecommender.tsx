import React, { useState, useEffect } from 'react';
import { Send, Zap, CheckCircle2, ExternalLink, Sparkles, TrendingUp, Building2, Calculator, Download, Copy, History } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAnalysisHistory } from '@/hooks/useAnalysisHistory';
import { HistoryDialog } from '@/components/HistoryDialog';
import { exportToPDF, copyToClipboard } from '@/utils/exportPDF';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Recommendation {
  name: string;
  matchPercentage: number;
  description: string;
  features: string[];
  businessValue: string;
  customers: string[];
  useCases: string[];
  pricing?: string;
}

interface RecommendationResponse {
  analysis: string;
  recommendations: Recommendation[];
}

const OracleSolutionRecommender = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationResponse | null>(null);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [currentQuery, setCurrentQuery] = useState('');
  
  const { history, addToHistory, clearHistory, removeItem } = useAnalysisHistory();
  const { toast } = useToast();

  const loadingMessages = [
    "Analisando seus requisitos...",
    "Buscando as melhores soluções Oracle...",
    "Identificando arquiteturas compatíveis...",
    "Calculando match inteligente...",
    "Preparando recomendações precisas..."
  ];

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [loading]);

  const analyzeProject = async (userInput: string) => {
    setLoading(true);
    setCurrentQuery(userInput);
    setMessages(prev => [...prev, { role: 'user', content: userInput }]);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-project', {
        body: { userInput }
      });

      if (error) {
        throw error;
      }

      if (data) {
        const parsedResponse: RecommendationResponse = data;
        
        setRecommendations(parsedResponse);
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: parsedResponse.analysis 
        }]);
        
        // Add to history
        addToHistory({
          query: userInput,
          analysis: parsedResponse.analysis,
          recommendations: parsedResponse.recommendations,
        });
        
        toast({
          title: "Análise concluída!",
          description: `${parsedResponse.recommendations.length} soluções Oracle recomendadas.`,
        });
      } else {
        throw new Error('Resposta inválida da API');
      }
    } catch (error: any) {
      console.error('Erro:', error);
      
      let errorMessage = 'Desculpe, ocorreu um erro ao processar sua solicitação.';
      
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.error) {
        errorMessage = error.error;
      }
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: errorMessage + ' Por favor, tente novamente em alguns instantes.' 
      }]);
      
      toast({
        variant: "destructive",
        title: "Erro na análise",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
      setInput('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      analyzeProject(input);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setRecommendations(null);
    setInput('');
    setCurrentQuery('');
  };

  const loadHistoryItem = (item: any) => {
    setCurrentQuery(item.query);
    setMessages([
      { role: 'user', content: item.query },
      { role: 'assistant', content: item.analysis }
    ]);
    setRecommendations({
      analysis: item.analysis,
      recommendations: item.recommendations,
    });
    toast({
      title: "Análise carregada",
      description: "Histórico restaurado com sucesso.",
    });
  };

  const handleExportPDF = () => {
    if (!recommendations || !currentQuery) return;
    
    exportToPDF({
      query: currentQuery,
      analysis: recommendations.analysis,
      recommendations: recommendations.recommendations,
    });
    
    toast({
      title: "PDF exportado!",
      description: "O arquivo foi baixado com sucesso.",
    });
  };

  const handleCopyToClipboard = () => {
    if (!recommendations || !currentQuery) return;
    
    copyToClipboard({
      query: currentQuery,
      analysis: recommendations.analysis,
      recommendations: recommendations.recommendations,
    });
    
    toast({
      title: "Copiado!",
      description: "Conteúdo copiado para a área de transferência.",
    });
  };

  const handleClearHistory = () => {
    clearHistory();
    toast({
      title: "Histórico limpo",
      description: "Todas as análises anteriores foram removidas.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* HEADER */}
      <header className="bg-card shadow-sm sticky top-0 z-50 border-b">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-4 md:py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="text-2xl md:text-3xl font-bold text-primary">ORACLE</div>
            <div className="border-l-2 border-border pl-3 md:pl-4">
              <h1 className="text-xl md:text-2xl font-semibold text-foreground">Solution Finder</h1>
            </div>
          </div>
          <HistoryDialog
            history={history}
            onLoadHistory={loadHistoryItem}
            onClearHistory={handleClearHistory}
            onRemoveItem={removeItem}
          />
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="bg-gradient-to-b from-card to-background py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-6 md:px-8 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4 md:mb-6">
            Encontre a Solução Oracle Ideal
          </h2>
          <p className="text-base md:text-xl text-muted-foreground mb-8 md:mb-10 max-w-2xl mx-auto leading-relaxed">
            Recomendações personalizadas com IA
          </p>
          <div className="inline-flex items-center gap-6 md:gap-8 text-sm text-muted-foreground bg-background/50 px-6 py-3 rounded-full border">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span>Rápido</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span>Preciso</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" />
              <span>Confiável</span>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-6 md:px-8 pb-20">
        {/* INSTRUCTION BOX */}
        <div className="bg-primary/5 border-l-4 border-primary rounded-xl p-5 md:p-6 mb-8 max-w-4xl mx-auto">
          <p className="text-sm md:text-base text-foreground leading-relaxed">
            <span className="font-semibold">Descreva seu projeto</span> e receba recomendações Oracle personalizadas
          </p>
        </div>

        {/* CHAT INTERFACE */}
        <div className="bg-card rounded-2xl shadow-lg overflow-hidden border max-w-4xl mx-auto transition-oracle hover:shadow-xl">
          {/* Messages */}
          <div className="min-h-[350px] md:min-h-[450px] max-h-[550px] overflow-y-auto p-6 md:p-8 space-y-4 md:space-y-6">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground py-16 md:py-20">
                <Sparkles className="w-14 h-14 md:w-16 md:h-16 mx-auto mb-4 text-primary opacity-50" />
                <p className="text-lg md:text-xl font-medium mb-2">Descreva seu projeto</p>
                <p className="text-sm md:text-base text-muted-foreground/80">
                  A IA analisará e recomendará as melhores soluções Oracle
                </p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
                >
                  <div
                    className={`max-w-2xl px-5 py-4 rounded-2xl transition-oracle ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-md shadow-md'
                        : 'bg-secondary text-secondary-foreground rounded-bl-md'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex justify-start animate-fade-in">
                <div className="bg-secondary text-secondary-foreground px-5 py-4 rounded-2xl rounded-bl-md">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-sm">{loadingMessages[loadingMessageIndex]}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-border p-6 md:p-8 bg-background/50">
            <form onSubmit={handleSubmit} className="space-y-4">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Descreva o projeto ou necessidade do cliente..."
                rows={4}
                className="w-full resize-none border-2 border-input rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary text-sm md:text-base text-foreground transition-oracle bg-background"
                disabled={loading}
              />
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="flex-1 px-6 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-oracle-red-hover disabled:opacity-50 disabled:cursor-not-allowed transition-oracle flex items-center justify-center gap-2 shadow-md hover:shadow-lg text-base"
                >
                  <Send className="w-5 h-5" />
                  Analisar Projeto
                </button>
                <button
                  type="button"
                  onClick={resetChat}
                  className="sm:w-auto px-6 py-3.5 border-2 border-primary text-primary rounded-xl font-semibold hover:bg-primary hover:text-primary-foreground transition-oracle text-base"
                >
                  Nova Análise
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RECOMMENDATIONS */}
        {recommendations && recommendations.recommendations && (
          <div className="mt-16">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
              <div>
                <h3 className="text-3xl font-bold text-foreground flex items-center gap-3 mb-2">
                  <CheckCircle2 className="w-8 h-8 text-success" />
                  Soluções Recomendadas
                </h3>
                <p className="text-muted-foreground ml-11">
                  {recommendations.recommendations.length} {recommendations.recommendations.length === 1 ? 'arquitetura encontrada' : 'arquiteturas encontradas'}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={handleExportPDF}
                  size="lg"
                  variant="outline"
                  className="flex items-center gap-2 border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <Download className="w-4 h-4" />
                  Exportar PDF
                </Button>
                <Button
                  onClick={handleCopyToClipboard}
                  size="lg"
                  variant="outline"
                  className="flex items-center gap-2 border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <Copy className="w-4 h-4" />
                  Copiar
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
              {recommendations.recommendations.map((rec, idx) => (
                <Card
                  key={idx}
                  className="relative flex flex-col h-full hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 animate-fade-in border-2"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  {/* Match Badge */}
                  <div
                    className={`absolute -top-4 -right-4 px-5 py-2.5 rounded-full text-white font-bold text-sm shadow-lg ${
                      rec.matchPercentage >= 70
                        ? 'bg-gradient-to-r from-success to-success'
                        : rec.matchPercentage >= 50
                        ? 'bg-gradient-to-r from-warning to-warning'
                        : 'bg-gradient-to-r from-muted to-muted'
                    }`}
                  >
                    {rec.matchPercentage}% Match
                  </div>

                  <CardHeader className="pb-4">
                    <CardTitle className="text-2xl text-primary pr-16 leading-tight">
                      {rec.name}
                    </CardTitle>
                    <CardDescription className="text-base leading-relaxed pt-2">
                      {rec.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col gap-6">
                    <Tabs defaultValue="overview" className="w-full">
                      <TabsList className="grid w-full grid-cols-3 mb-6">
                        <TabsTrigger value="overview" className="text-xs">Visão Geral</TabsTrigger>
                        <TabsTrigger value="benefits" className="text-xs">Benefícios</TabsTrigger>
                        <TabsTrigger value="details" className="text-xs">Detalhes</TabsTrigger>
                      </TabsList>

                      <TabsContent value="overview" className="space-y-4 mt-0">
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                            Principais Funcionalidades
                          </p>
                          <ul className="space-y-2.5">
                            {rec.features.slice(0, 3).map((feature, fidx) => (
                              <li key={fidx} className="flex items-start gap-2.5 text-sm text-foreground">
                                <CheckCircle2 className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />
                                <span className="leading-relaxed">{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </TabsContent>

                      <TabsContent value="benefits" className="space-y-4 mt-0">
                        <div className="bg-success/10 rounded-xl p-4 border border-success/20">
                          <p className="text-xs font-semibold text-success mb-3 uppercase flex items-center gap-1.5 tracking-wide">
                            <TrendingUp className="w-3.5 h-3.5" />
                            Valor para o Negócio
                          </p>
                          <p className="text-sm text-foreground leading-relaxed">
                            {rec.businessValue}
                          </p>
                        </div>
                        
                        {rec.features.length > 3 && (
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                              Outras Funcionalidades
                            </p>
                            <ul className="space-y-2">
                              {rec.features.slice(3).map((feature, fidx) => (
                                <li key={fidx} className="flex items-start gap-2.5 text-sm text-foreground">
                                  <CheckCircle2 className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />
                                  <span className="leading-relaxed">{feature}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="details" className="space-y-4 mt-0">
                        {rec.customers && rec.customers.length > 0 && (
                          <div className="bg-primary/5 rounded-xl p-4 border border-primary/10">
                            <p className="text-xs font-semibold text-primary mb-3 uppercase flex items-center gap-1.5 tracking-wide">
                              <Building2 className="w-3.5 h-3.5" />
                              Parceiros que Utilizam
                            </p>
                            <ul className="space-y-1.5">
                              {rec.customers.map((customer, cidx) => (
                                <li key={cidx} className="text-sm text-foreground">
                                  • {customer}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="bg-secondary rounded-xl p-4">
                          <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                            Casos de Uso Similares
                          </p>
                          <ul className="space-y-1.5">
                            {rec.useCases.map((useCase, uidx) => (
                              <li key={uidx} className="text-sm text-foreground">
                                • {useCase}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {rec.pricing && (
                          <div className="bg-muted/30 rounded-xl p-4">
                            <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                              Precificação
                            </p>
                            <p className="text-sm text-foreground leading-relaxed">
                              {rec.pricing}
                            </p>
                          </div>
                        )}
                      </TabsContent>
                    </Tabs>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3 mt-auto pt-4">
                      <a
                        href="https://docs.oracle.com/solutions/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-3 bg-primary text-primary-foreground text-center rounded-lg text-sm font-semibold hover:bg-oracle-red-hover transition-oracle flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                      >
                        Arquiteturas
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href="https://www.oracle.com/br/customers/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-3 border-2 border-primary text-primary text-center rounded-lg text-sm font-semibold hover:bg-primary hover:text-primary-foreground transition-oracle flex items-center justify-center gap-2"
                      >
                        Casos de Uso
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href="https://www.oracle.com/br/cloud/costestimator.html"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="col-span-2 px-4 py-3 bg-secondary text-secondary-foreground border-2 border-secondary text-center rounded-lg text-sm font-semibold hover:bg-secondary/80 transition-oracle flex items-center justify-center gap-2"
                      >
                        <Calculator className="w-4 h-4" />
                        Calculadora de Custos
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-oracle-dark text-gray-300 py-16 mt-32 border-t">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <p className="text-lg font-semibold mb-6">Oracle Solution Recommender © 2025</p>
          <div className="flex items-center justify-center gap-8 text-sm mb-6">
            <a href="https://docs.oracle.com/solutions/" className="hover:text-white transition-oracle hover:underline">
              Documentação
            </a>
            <span className="text-gray-500">|</span>
            <a href="https://www.oracle.com/support/" className="hover:text-white transition-oracle hover:underline">
              Suporte
            </a>
            <span className="text-gray-500">|</span>
            <a href="https://www.oracle.com/legal/" className="hover:text-white transition-oracle hover:underline">
              Termos de Uso
            </a>
          </div>
          <p className="text-xs text-gray-400">
            Desenvolvido para Oracle Cloud Challenge 2025
          </p>
        </div>
      </footer>
    </div>
  );
};

export default OracleSolutionRecommender;
