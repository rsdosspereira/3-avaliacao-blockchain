from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
)

OUTPUT_PATH = Path(__file__).resolve().parent.parent / "relatorio.pdf"


def build_pdf():
    doc = SimpleDocTemplate(
        str(OUTPUT_PATH),
        pagesize=A4,
        rightMargin=2.0 * cm,
        leftMargin=2.0 * cm,
        topMargin=2.0 * cm,
        bottomMargin=2.0 * cm,
        title="Relatório Técnico — AcadCoin (ACAD)",
        author="Rubens Soares dos Santos Pereira",
    )

    styles = getSampleStyleSheet()
    primary = colors.HexColor("#1e1b4b")
    accent = colors.HexColor("#4f46e5")
    slate = colors.HexColor("#334155")
    light_bg = colors.HexColor("#f1f5f9")
    border_col = colors.HexColor("#cbd5e1")

    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=20,
        leading=25,
        textColor=primary,
        alignment=0,
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=11,
        leading=15,
        textColor=accent,
        spaceAfter=12,
    )
    h1_style = ParagraphStyle(
        "H1",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=17,
        textColor=primary,
        spaceBefore=14,
        spaceAfter=6,
    )
    h2_style = ParagraphStyle(
        "H2",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=10.5,
        leading=14,
        textColor=accent,
        spaceBefore=8,
        spaceAfter=4,
    )
    body_style = ParagraphStyle(
        "Body",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=14,
        textColor=slate,
        spaceAfter=6,
    )
    bullet_style = ParagraphStyle(
        "BulletItem",
        parent=body_style,
        leftIndent=14,
        bulletIndent=4,
        spaceAfter=3,
    )
    note_style = ParagraphStyle(
        "NoteBox",
        parent=body_style,
        fontSize=8.8,
        backColor=light_bg,
        borderPadding=8,
        borderColor=accent,
        borderWidth=0.6,
        spaceBefore=6,
        spaceAfter=8,
    )

    story = []

    # Header / Capa compacta
    story.append(Paragraph("Relatório Técnico — AcadCoin (ACAD)", title_style))
    story.append(
        Paragraph(
            "Prova Prática 2: Desenvolvimento e Implantação de um Token ERC-20 Original na Blockchain Ethereum",
            subtitle_style,
        )
    )
    story.append(HRFlowable(width="100%", thickness=1.2, color=accent, spaceAfter=10))

    meta_data = [
        ["Disciplina", "Blockchain, Smart Contracts e Web3"],
        ["Autor", "Rubens Soares dos Santos Pereira"],
        ["Instituição / Curso", "Universidade Estadual do Piauí (UESPI) — Bacharelado em Ciência da Computação"],
        ["Token / Padrão", "AcadCoin (ACAD) — ERC-20 (OpenZeppelin v5)"],
        ["Rede de Deploy", "Ethereum Sepolia (Chain ID: 11155111)"],
        ["Endereço do Contrato", "0x9B5A16E90ecf29774D454B945504999065f71207"],
        ["Hash do Deploy", "0xca8bacfe1298908595737628ff7bb976cf10485c5fa824f66ef34dbfaf386e53"],
        ["Bloco de Confirmação", "12263523 (Ethereum Sepolia)"],
        ["Link Etherscan", "https://sepolia.etherscan.io/address/0x9B5A16E90ecf29774D454B945504999065f71207"],
        ["Repositório GitHub", "https://github.com/rsdosspereira/3-avaliacao-blockchain"],
    ]
    meta_table = Table(meta_data, colWidths=[4.5 * cm, 12.5 * cm])
    meta_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), light_bg),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.8),
                ("TEXTCOLOR", (0, 0), (-1, -1), slate),
                ("GRID", (0, 0), (-1, -1), 0.4, border_col),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(meta_table)
    story.append(Spacer(1, 8))

    # 1. Introdução
    story.append(Paragraph("1. Introdução", h1_style))
    story.append(
        Paragraph(
            "O <b>AcadCoin (ACAD)</b> é um token digital fungível desenvolvido no padrão <b>ERC-20</b> sobre a Ethereum Virtual Machine (EVM), projetado com propósito real para o ecossistema universitário. Seu objetivo é incentivar o engajamento estudantil por meio de um ativo digital transparente, rastreável e programável.",
            body_style,
        )
    )
    story.append(
        Paragraph(
            "Atividades como participação em eventos acadêmicos, monitorias, projetos de extensão e devolução pontual na biblioteca costumam depender de controles manuais descentralizados. Com o AcadCoin, a instituição distribui recompensas on-chain, permitindo que estudantes acompanhem seu saldo em tempo real pela carteira MetaMask, transfiram tokens entre pares e resgatem benefícios por meio de queima verificável (burn).",
            body_style,
        )
    )

    # 2. Tokenomics
    story.append(Paragraph("2. Tokenomics", h1_style))
    story.append(Paragraph("2.1 Parâmetros Econômicos e Utilidade", h2_style))
    tokenomics_bullets = [
        "<b>Supply Inicial (INITIAL_SUPPLY):</b> 1.000.000 ACAD (18 decimais), cunhados no construtor para a carteira administradora.",
        "<b>Teto Máximo (MAX_SUPPLY):</b> 10.000.000 ACAD, constante imutável que impede emissão inflacionária irrestrita.",
        "<b>Utilidade Acadêmica:</b> Recompensas em eventos, palestras, hackathons, monitorias e incentivo ao uso responsável da biblioteca.",
        "<b>Mecanismo Deflacionário (Burn):</b> Resgate de benefícios institucionais realiza a queima definitiva de tokens, reduzindo o supply circulante.",
    ]
    for item in tokenomics_bullets:
        story.append(Paragraph(f"• {item}", bullet_style))

    story.append(Paragraph("2.2 Distribuição Planejada do Supply Inicial", h2_style))
    dist_data = [
        ["Alocação", "Percentual", "Quantidade (ACAD)", "Finalidade"],
        ["Fundo de Recompensas Acadêmicas", "45%", "450.000", "Eventos, palestras, hackathons e monitorias"],
        ["Programa Biblioteca & Campus", "25%", "250.000", "Incentivos de biblioteca e laboratórios"],
        ["Pesquisa & Extensão", "20%", "200.000", "Premiações científicas e projetos estudantis"],
        ["Reserva Institucional", "10%", "100.000", "Tesouraria, manutenção e parcerias"],
    ]
    dist_table = Table(dist_data, colWidths=[5.2 * cm, 2.2 * cm, 3.1 * cm, 6.5 * cm])
    dist_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), primary),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("ALIGN", (1, 0), (2, -1), "CENTER"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, light_bg]),
                ("GRID", (0, 0), (-1, -1), 0.4, border_col),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.append(dist_table)

    # 3. Arquitetura
    story.append(Paragraph("3. Arquitetura da Solução", h1_style))
    story.append(
        Paragraph(
            "A solução foi estruturada em três camadas desacopladas, priorizando segurança, manutenibilidade e experiência de uso:",
            body_style,
        )
    )
    arch_bullets = [
        "<b>Frontend Web3 (React + Vite + Tailwind + ethers.js v6):</b> Dashboard moderno que integra a extensão MetaMask (EIP-1193), detecta e facilita a troca para a rede Ethereum Sepolia, exibe métricas em tempo real (saldo, supply, progresso até o teto e status do contrato) e oferece fluxos de Transferência, Burn e Painel Administrativo (Owner).",
        "<b>Smart Contract (Solidity 0.8.24 + OpenZeppelin v5):</b> Herda módulos auditados (ERC20, ERC20Burnable, ERC20Pausable, Ownable) e implementa regras próprias com <i>constructor</i>, <i>mapping(address =&gt; bool) blacklisted</i>, validações <i>require</i> e 4 funcionalidades extras: Mint com teto máximo, Burn, Pause/Unpause emergencial e Blacklist.",
        "<b>Blockchain (Ethereum Sepolia + Etherscan):</b> Camada imutável responsável por consenso, armazenamento de saldos, execução da EVM e transparência pública via explorador de blocos.",
    ]
    for item in arch_bullets:
        story.append(Paragraph(f"• {item}", bullet_style))

    story.append(
        Paragraph(
            "<b>Segurança Aplicada:</b> Proteção nativa contra overflow/underflow (Solidity 0.8+), controle de acesso via <i>onlyOwner</i>, bloqueio de auto-inclusão do owner na blacklist, sobrescrita unificada do hook <i>_update</i> (garantindo que transfer, mint e burn respeitem pausa e blacklist) e isolamento de chaves privadas via <i>.env</i> fora do Git.",
            note_style,
        )
    )

    # 4. Custos de Gas
    story.append(Paragraph("4. Análise de Custos (Gas)", h1_style))
    story.append(
        Paragraph(
            "Os valores de consumo de Gas abaixo foram medidos em ambiente EVM via <b>Hardhat Gas Reporter</b> utilizando compilador <b>solc 0.8.24</b> com otimizador habilitado (<b>runs: 200</b>):",
            body_style,
        )
    )
    gas_data = [
        ["Operação", "Gas Mín.", "Gas Máx.", "Gas Médio", "Observação Técnica"],
        ["Deploy (AcadCoin)", "—", "—", "1.082.629", "3,6% do limite de bloco (30M gas)"],
        ["transfer", "53.452", "58.252", "57.452", "Inicialização de slot de storage na 1ª transferência"],
        ["mint", "—", "—", "60.228", "Valida MAX_SUPPLY, blacklist e emite evento"],
        ["burn", "—", "—", "40.572", "Reduz saldo do titular e totalSupply"],
        ["setBlacklist", "26.163", "48.075", "40.771", "Escrita em mapping (48k ativar / 26k remover)"],
        ["pause", "—", "—", "27.787", "Ativa flag de emergência ERC20Pausable"],
        ["unpause", "—", "—", "27.742", "Retoma movimentações normais do token"],
    ]
    gas_table = Table(gas_data, colWidths=[3.3 * cm, 2.0 * cm, 2.0 * cm, 2.2 * cm, 7.5 * cm])
    gas_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), primary),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.4),
                ("ALIGN", (1, 0), (3, -1), "CENTER"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, light_bg]),
                ("GRID", (0, 0), (-1, -1), 0.4, border_col),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.append(gas_table)
    story.append(Spacer(1, 6))
    story.append(
        Paragraph(
            "Em um cenário de taxa base de 10 Gwei na mainnet Ethereum, uma transferência média de ACAD (57.452 gas) custaria ~0,0005745 ETH. Na testnet Ethereum Sepolia, todas as operações são validadas com custo financeiro real zero via faucet.",
            body_style,
        )
    )

    # 5. Testes e Evidências
    story.append(Paragraph("5. Testes e Evidências", h1_style))
    story.append(
        Paragraph(
            "A suíte automatizada em <b>Hardhat + Chai</b> executou <b>11 cenários de teste</b> com <b>100% de aprovação</b>, validando todos os requisitos obrigatórios e controles de segurança:",
            body_style,
        )
    )
    tests_bullets = [
        "Metadados ERC-20 (nome, símbolo, decimais, supply inicial, teto máximo e owner).",
        "Transferências válidas (transfer / balanceOf / evento Transfer) e rejeição por saldo insuficiente.",
        "Mint autorizado pelo owner, bloqueio de mint por não-owner e bloqueio acima de MAX_SUPPLY.",
        "Burn voluntário reduzindo corretamente o saldo da conta e o totalSupply.",
        "Pause/Unpause bloqueando movimentações durante pausa e restringindo acesso ao owner.",
        "Blacklist bloqueando envio e recebimento de contas restritas, com proteção ao próprio owner.",
    ]
    for item in tests_bullets:
        story.append(Paragraph(f"• {item}", bullet_style))

    story.append(Paragraph("5.1 Evidências em Testnet (Checklist de Prints)", h2_style))
    story.append(
        Paragraph(
            "<i>Espaço reservado para anexar as capturas de tela após o deploy na Sepolia: (1) Página do contrato verificado no Sepolia Etherscan; (2) Dashboard React conectado à MetaMask com saldo de ACAD; (3) Confirmação de transferência na MetaMask e hash no Etherscan; (4) Execução de Burn ou função administrativa (Mint/Pause/Blacklist).</i>",
            note_style,
        )
    )

    def add_page_number(canvas, doc_obj):
        canvas.saveState()
        canvas.setFont("Helvetica", 8)
        canvas.setFillColor(colors.HexColor("#64748b"))
        canvas.drawRightString(
            A4[0] - 2.0 * cm, 1.2 * cm, f"AcadCoin (ACAD) — Página {doc_obj.page}"
        )
        canvas.restoreState()

    doc.build(story, onFirstPage=add_page_number, onLaterPages=add_page_number)
    print(f"PDF gerado com sucesso em: {OUTPUT_PATH}")


if __name__ == "__main__":
    build_pdf()
