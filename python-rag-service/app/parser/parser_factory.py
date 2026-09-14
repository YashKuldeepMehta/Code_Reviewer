from tree_sitter_language_pack import get_parser

class ParserFactory:
    
    @staticmethod    
    def get_parser(language : str):
        try:
            return get_parser(language.lower())
        except Exception as e:
            raise ValueError(f"Tree Sitter parser does not exist for {language}")
        

    