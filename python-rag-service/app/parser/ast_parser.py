from app.parser.parser_factory import ParserFactory

class ASTParser:
  
    @staticmethod
    def parse(code : str, language : str):
        parser = ParserFactory.get_parser(language)
        tree = parser.parse(bytes(code, "utf-8"))
        return tree.root_node
    
